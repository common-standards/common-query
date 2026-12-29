import { serializeValueAsJson } from "@typespec/compiler";
import { $ } from "@typespec/compiler/typekit";
import type {
  IndeterminateEntity,
  Program,
  Type,
  Value,
} from "@typespec/compiler";

export type Expression = Type | Value | IndeterminateEntity;

export interface CompiledExpression {
  json: unknown;
  type?: Type;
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
  if (arg.entityKind === "Indeterminate")
    return compileExpression(program, arg.type);
  if (arg.entityKind === "Value") {
    if (arg.valueKind === "ArrayValue" || arg.valueKind === "ObjectValue")
      throw new Error("Lists and objects are not supported yet.");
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
  }
  throw new Error("Use a literal string, number, boolean, or null.");
}
