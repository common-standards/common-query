import type { Program, Type } from "@typespec/compiler";
import { $ } from "@typespec/compiler/typekit";
import type { CompiledExpression } from "./expression.js";

export function knownType(
  program: Program,
  value: CompiledExpression,
): Type | undefined {
  if (!value.itemTypes) return value.type;
  const types = [...new Set(value.itemTypes)];
  const item = types.length > 1 ? $(program).union.create(types) : types[0];
  return $(program).array.create(item ?? $(program).intrinsic.any);
}
