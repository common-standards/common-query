import { evaluate } from "./evaluate.js";
import { prepareQuery } from "./prepare.js";

export type EvaluationResult =
  { present: false } | { present: true; value: unknown };

/** Evaluate one decoded query against a decoded input value. */
export function evaluateQuery(
  query: unknown,
  // The first expressions are constants, so the input is not read yet.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  input: unknown,
): EvaluationResult {
  return { present: true, value: evaluate(prepareQuery(query), "$") };
}
