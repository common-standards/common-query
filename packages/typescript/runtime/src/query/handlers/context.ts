export interface EvaluationContext {
  scope: unknown;
  root: unknown;
  location: string;
  evaluate(expression: unknown, scope: unknown, location: string): unknown;
}

export type KeywordHandler = (
  argument: unknown,
  context: EvaluationContext,
) => unknown;
