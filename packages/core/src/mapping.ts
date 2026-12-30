import {
  isArrayModelType,
  walkPropertiesInherited,
  type Model,
  type Program,
  type ModelProperty,
  type Scalar,
  type DiagnosticTarget,
  type Type,
} from "@typespec/compiler";
import { $ } from "@typespec/compiler/typekit";
import { knownType } from "./expression-collections.js";
import { compileExpression, type Expression } from "./expression.js";

export interface Slot {
  expression: Expression;
  node: DiagnosticTarget;
}
export type QueryTarget = Model | ModelProperty | Scalar;

export function compileValue(program: Program, slot: Slot, expected: Type) {
  const result = compileExpression(program, slot.expression);
  const list =
    expected.kind === "Model" && isArrayModelType(program, expected)
      ? expected.indexer.value
      : undefined;
  const unknown = expected.kind === "Intrinsic" && expected.name === "unknown";
  const actual = knownType(program, result);
  if (actual && !unknown) {
    const actualList =
      actual.kind === "Tuple" ||
      (actual.kind === "Model" && isArrayModelType(program, actual));
    if (actualList && !list && expected.kind !== "Union")
      throw new Error("A list expression requires a list target.");
    if (
      result.itemTypes && list
        ? result.itemTypes.some(
            (item) => !$(program).type.isAssignableTo(item, list),
          )
        : !$(program).type.isAssignableTo(actual, expected)
    )
      throw new Error("Expression type does not fit the query output.");
  }
  return result.json;
}

export function compileObject(
  program: Program,
  model: Model,
  values: Map<QueryTarget, Slot>,
  ancestors: ReadonlySet<Model> = new Set(),
): Record<string, unknown> {
  if (ancestors.has(model))
    throw new Error(
      `Recursive output model '${model.name}' needs an explicit @value.`,
    );
  const nestedAncestors = new Set([...ancestors, model]);
  const output: Record<string, unknown> = Object.create(null);
  for (const property of walkPropertiesInherited(model)) {
    const key = property.name.startsWith("$")
      ? "$" + property.name
      : property.name;
    if (Object.hasOwn(output, key)) continue;
    const slot = values.get(property);
    if (slot) {
      output[key] = compileValue(program, slot, property.type);
      continue;
    }
    const child = property.type;
    if (
      child.kind === "String" ||
      child.kind === "Number" ||
      child.kind === "Boolean" ||
      (child.kind === "Intrinsic" && child.name === "null")
    ) {
      output[key] = compileExpression(program, child).json;
      continue;
    }
    if (
      child.kind !== "Model" ||
      child.indexer ||
      ![...walkPropertiesInherited(child)].length
    )
      throw new Error(`Query output field '${property.name}' requires @value.`);
    output[key] = compileObject(program, child, values, nestedAncestors);
  }
  return output;
}
