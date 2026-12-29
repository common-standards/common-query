import type {
  DiagnosticTarget,
  Model,
  ModelProperty,
  Program,
  Scalar,
  Type,
} from "@typespec/compiler";
import { $ } from "@typespec/compiler/typekit";
import { compileExpression, type Expression } from "./expression.js";

export interface Slot {
  expression: Expression;
  node: DiagnosticTarget;
}
export type QueryTarget = Model | ModelProperty | Scalar;

export function compileValue(program: Program, slot: Slot, expected: Type) {
  const { json, type } = compileExpression(program, slot.expression);
  const unknown = expected.kind === "Intrinsic" && expected.name === "unknown";
  if (type && !unknown && !$(program).type.isAssignableTo(type, expected))
    throw new Error("Expression type does not fit the query output.");
  return json;
}
