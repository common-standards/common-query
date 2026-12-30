import { normalizeJson } from "./value.js";
import { evaluate } from "./evaluate.js";
import { prepareQuery } from "./prepare.js";
import type { Transforms } from "./transform.js";

export type EvaluationResult =
  { present: false } | { present: true; value: unknown };

/** Evaluate one decoded query against a decoded input value. */
export function evaluateQuery(
  query: unknown,
  input: unknown,
  transforms: Transforms = {},
): EvaluationResult {
  const prepared = prepareQuery(query, transforms);
  return evaluateAt(
    prepared.expression,
    input,
    input,
    undefined,
    prepared.transforms,
  );
}

/** Preview an expression in the scope of one collection item. */
export function evaluateAt(
  expression: unknown,
  input: unknown,
  scope: unknown,
  index?: number,
  transforms: Transforms = {},
): EvaluationResult {
  const value = evaluate(expression, scope, "$", input, transforms, index);
  return value === undefined
    ? { present: false }
    : { present: true, value: normalizeJson(value) };
}
