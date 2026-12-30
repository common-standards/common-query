import { getNamespaceFullName, isArrayModelType } from "@typespec/compiler";
import type { Program, Type } from "@typespec/compiler";
import { $ } from "@typespec/compiler/typekit";
import type { CompiledExpression, Expression } from "./expression.js";
import { checkInterpretation, interpretationOf } from "./interpretation.js";

export function compileCollection(
  program: Program,
  name: "Each" | "Filter" | "Sort",
  source: Expression,
  mapper: Expression | undefined,
  ordering: Expression | undefined,
  scope: Type | undefined,
  visit: (expression: Expression, scope?: Type) => CompiledExpression,
): CompiledExpression {
  const items = visit(source, scope);
  const itemTypes = listItems(program, items, name);
  const item = itemTypes.length === 1 ? itemTypes[0] : undefined;
  if (name === "Sort") {
    const by = sortCriteria(program, mapper, ordering, item, (expr) =>
      visit(expr, item),
    );
    return {
      json: { $sort: { items: items.json, ...(by && { by }) } },
      itemTypes,
    };
  }
  const inItemScope = mapper === undefined ? undefined : visit(mapper, item);
  if (name === "Each") {
    const mappedType = inItemScope && knownType(program, inItemScope);
    return {
      json: {
        $each: {
          items: items.json,
          ...(inItemScope && { return: inItemScope.json }),
        },
      },
      itemTypes: inItemScope ? (mappedType ? [mappedType] : []) : itemTypes,
    };
  }

  if (!inItemScope) throw new Error("Filter needs a predicate.");
  requireBoolean(
    program,
    knownType(program, inItemScope),
    "Filter needs a boolean predicate.",
  );
  return {
    json: { $filter: { items: items.json, where: inItemScope.json } },
    itemTypes,
  };
}

function sortCriteria(
  program: Program,
  by: Expression | undefined,
  order: Expression | undefined,
  item: Type | undefined,
  read: (value: Expression) => CompiledExpression,
) {
  function criterion(
    value: Expression | undefined,
    ordering: Expression | undefined,
    interpretation?: Expression,
  ) {
    const option = (arg: Expression | undefined) =>
      arg && !isNever(arg) ? read(arg).json : undefined;
    const direction = option(ordering);
    if (direction !== undefined && direction !== "asc" && direction !== "desc")
      throw new Error("Sort order must be 'asc' or 'desc'.");
    const key = value
      ? read(value)
      : { json: { $get: "$$CURRENT" }, type: item };
    const as = interpretationOf(program, option(interpretation), [key]);
    if (as !== undefined) checkInterpretation(program, as, key);
    return {
      value: key.json,
      ...(direction && { order: direction }),
      ...(as !== undefined && { as }),
    };
  }
  if (by?.entityKind === "Type" && by.kind === "Tuple") {
    if (order || !by.values.length)
      throw new Error("Supply one or more By criteria with their own order.");
    return by.values.map((key) => {
      if (
        key.kind !== "Model" ||
        key.name !== "By" ||
        !key.namespace ||
        getNamespaceFullName(key.namespace) !== "CommonQuery.Expr" ||
        !key.templateMapper
      )
        throw new Error("Sort criteria must use By.");
      const [value, direction, interpretation] = key.templateMapper.args;
      return criterion(value, direction, interpretation);
    });
  }
  const single = criterion(by, order);
  return by || order || single.as ? [single] : undefined;
}

export function isNever(arg: Expression) {
  return (
    arg.entityKind === "Type" &&
    arg.kind === "Intrinsic" &&
    arg.name === "never"
  );
}

export function knownType(
  program: Program,
  value: CompiledExpression,
): Type | undefined {
  if (!value.itemTypes) return value.type;
  const types = [...new Set(value.itemTypes)];
  const item = types.length > 1 ? $(program).union.create(types) : types[0];
  return $(program).array.create(item ?? $(program).intrinsic.any);
}

export function listItems(
  program: Program,
  value: CompiledExpression,
  operator: string,
): readonly Type[] {
  if (value.itemTypes) return value.itemTypes;
  if (value.type?.kind === "Tuple") return value.type.values;
  if (value.type?.kind === "Model" && isArrayModelType(program, value.type))
    return [value.type.indexer.value];
  if (
    value.type &&
    !(value.type.kind === "Intrinsic" && value.type.name === "unknown")
  )
    throw new Error(`${operator} needs a list expression.`);
  return [];
}

export function requireBoolean(
  program: Program,
  type: Type | undefined,
  message: string,
) {
  if (
    type &&
    !(type.kind === "Intrinsic" && type.name === "unknown") &&
    !$(program).type.isAssignableTo(type, program.checker.getStdType("boolean"))
  )
    throw new Error(message);
}
