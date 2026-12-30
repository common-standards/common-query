import type { Program, Type } from "@typespec/compiler";
import { $ } from "@typespec/compiler/typekit";
import type { Expression, CompiledExpression } from "./expression.js";
import {
  isNever,
  knownType,
  listItems,
  requireBoolean,
} from "./expression-collections.js";
import { checkInterpretation, interpretationOf } from "./interpretation.js";
import { acceptsTransformInput, transformDeclaration } from "./transforms.js";

type ScalarResult = "numeric" | "boolean";

export const unary = new Map<string, [string, ScalarResult]>([
  ["Exists", ["$exists", "boolean"]],
  ["Not", ["$not", "boolean"]],
  ["And", ["$and", "boolean"]],
  ["Or", ["$or", "boolean"]],
  ["Count", ["$count", "numeric"]],
  ["Sum", ["$sum", "numeric"]],
  ["Multiply", ["$multiply", "numeric"]],
]);

export const named = new Map<
  string,
  [string, ScalarResult | undefined, string[]]
>([
  ["Is", ["$is", "boolean", ["left", "operator", "right", "as"]]],
  ["Lookup", ["$lookup", undefined, ["value", "in", "else"]]],
  ["Subtract", ["$subtract", "numeric", ["value", "minus"]]],
  ["Divide", ["$divide", "numeric", ["value", "by"]]],
  ["Round", ["$round", "numeric", ["value", "places"]]],
  ["Transform", ["$transform", undefined, ["name", "value", "params"]]],
]);

export function compileOperator(
  program: Program,
  name: string,
  args: readonly Expression[],
  scope: Type | undefined,
  visit: (value: Expression, scope?: Type) => CompiledExpression,
): CompiledExpression {
  const single = unary.get(name);
  if (single) {
    const [word, result] = single;
    const operand = visit(args[0], scope);
    if (name === "And" || name === "Or" || name === "Count") {
      const items = listItems(program, operand, name);
      if (name !== "Count")
        for (const item of items)
          requireBoolean(program, item, `${name} needs boolean list items.`);
    }
    return {
      json: { [word]: operand.json },
      type: program.checker.getStdType(result),
    };
  }

  const definition = named.get(name);
  if (!definition) throw new Error(`Unsupported expression template ${name}.`);
  const [word, result, keys] = definition;
  const operands = args.map((arg) =>
    isNever(arg) ? undefined : visit(arg, scope),
  );
  const parts = Object.fromEntries(
    keys.flatMap((key, index) =>
      operands[index] ? [[key, operands[index].json]] : [],
    ),
  );
  if (name === "Is") {
    const { operator } = parts;
    const left = operands[0]!;
    const right = operands[2]!;
    const as = interpretationOf(program, parts.as, [left, right], operator);
    if (as !== undefined) {
      if (operator === "like")
        throw new Error("Typed comparisons do not support like.");
      checkInterpretation(program, as, left);
      checkInterpretation(program, as, right, operator === "in");
      parts.as = as;
    }
  }
  if (name === "Round" && operands[1]) {
    const places = knownType(program, operands[1]);
    if (
      places &&
      !(places.kind === "Intrinsic" && places.name === "unknown") &&
      !$(program).type.isAssignableTo(
        places,
        program.checker.getStdType("numeric"),
      )
    )
      throw new Error("Round needs numeric decimal places.");
    if (
      typeof parts.places === "number" &&
      (!Number.isInteger(parts.places) || Math.abs(parts.places) > 308)
    )
      throw new Error(
        "Round needs integer decimal places between -308 and 308.",
      );
  }
  if (name === "Transform") {
    if (typeof parts.name !== "string" || !parts.name)
      throw new Error("Transform needs a nonempty name.");
    if (parts.params === null) delete parts.params;

    const member = operands[0]?.type;
    const declaration =
      member?.kind === "EnumMember"
        ? transformDeclaration(program, member)
        : undefined;
    if (declaration) {
      const value = operands[1] && knownType(program, operands[1]);
      if (
        value &&
        !(value.kind === "Intrinsic" && value.name === "unknown") &&
        !acceptsTransformInput(program, value, declaration.input)
      )
        throw new Error(
          `Transform '${parts.name}' input does not match its declaration.`,
        );
      const params = operands[2] && knownType(program, operands[2]);
      if (
        declaration.params
          ? !params ||
            !$(program).type.isAssignableTo(params, declaration.params)
          : parts.params !== undefined
      )
        throw new Error(
          `Transform '${parts.name}' parameters do not match its declaration.`,
        );
    }
  }
  return {
    json: { [word]: parts },
    type: result && program.checker.getStdType(result),
  };
}
