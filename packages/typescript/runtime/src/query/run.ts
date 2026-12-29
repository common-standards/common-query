import { normalizeJson } from "./value.js";
import { evaluate } from "./evaluate.js";
import { prepareQuery } from "./prepare.js";

export type EvaluationResult =
  { present: false } | { present: true; value: unknown };

/** Evaluate one decoded query against a decoded input value. */
export function evaluateQuery(
  query: unknown,
  input: unknown,
): EvaluationResult {
  const value = evaluate(prepareQuery(query), input, "$", input);
  return value === undefined
    ? { present: false }
    : { present: true, value: normalizeJson(value) };
}
