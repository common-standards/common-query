/** Evaluate an expression. A string, number, boolean, or null is a constant. */
export function evaluate(expression: unknown, location: string): unknown {
  if (typeof expression === "object" && expression !== null)
    throw new Error(`${location}: unsupported expression`);
  return expression;
}
