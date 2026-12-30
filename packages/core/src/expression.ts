import { getNamespaceFullName, serializeValueAsJson } from "@typespec/compiler";
import { $ } from "@typespec/compiler/typekit";
import type {
  IndeterminateEntity,
  Program,
  Type,
  Value,
} from "@typespec/compiler";

import { knownType } from "./expression-collections.js";

export type Expression = Type | Value | IndeterminateEntity;

export interface CompiledExpression {
  json: unknown;
  type?: Type;
  itemTypes?: readonly Type[];
}

export function compileExpression(
  program: Program,
  arg: Expression,
): CompiledExpression {
  if (
    typeof arg === "string" ||
    typeof arg === "boolean" ||
    typeof arg === "number"
  )
    return { json: arg, type: $(program).literal.create(arg) };
  if (arg === null) return { json: null, type: $(program).intrinsic.null };
  if (!("entityKind" in arg)) return { json: { $literal: arg } };
  if (arg.entityKind === "Indeterminate")
    return compileExpression(program, arg.type);
  if (arg.entityKind === "Value") {
    const json = serializeValueAsJson(program, arg, arg.type);
    if (json === undefined)
      throw new Error("Expression argument could not be represented as JSON.");
    return { json, type: arg.type };
  }
  switch (arg.kind) {
    case "String":
    case "Boolean":
      return { json: arg.value, type: arg };
    case "Number": {
      const value = arg.numericValue.asNumber();
      const json =
        value === null ||
        (Number.isInteger(value) && !Number.isSafeInteger(value))
          ? arg.numericValue.toString()
          : value;
      return { json, type: arg };
    }
    case "Intrinsic":
      if (arg.name === "null") return { json: null, type: arg };
      break;
    case "EnumMember":
      return { json: arg.value ?? arg.name, type: arg };
    case "Tuple": {
      const items = arg.values.map((value) =>
        compileExpression(program, value),
      );
      return {
        json: items.map(({ json }) => json),
        itemTypes: items.flatMap((item) => {
          const type = knownType(program, item);
          return type ? [type] : [];
        }),
      };
    }
    case "Model":
      if (
        arg.namespace &&
        getNamespaceFullName(arg.namespace) === "CommonQuery.Expr" &&
        arg.templateMapper &&
        arg.name === "Literal"
      ) {
        const value = compileExpression(program, arg.templateMapper.args[0]);
        return { ...value, json: { $literal: value.json } };
      }
  }
  throw new Error("Use a literal, tuple, or CommonQuery expression template.");
}
