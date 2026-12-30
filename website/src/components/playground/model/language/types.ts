/** An expression's source range, children and decoded query value. */
export interface ExpressionNode {
  name: string;
  s: number;
  e: number;
  args: ExpressionNode[];
  ast: unknown;
  by?: Record<string, unknown>;
}
export interface Environment {
  model: string | null;
  depth: number;
}
export type Models = Record<string, Record<string, string>>;
export interface Context {
  INPUT: unknown;
  TYPES: Models;
  ROOT: Environment;
  START: unknown;
  declaration: string;
}
export interface Preview {
  ok: boolean;
  missing?: boolean;
  value?: unknown;
  error?: string;
}
export interface Scope {
  scope: unknown;
  depth: number;
  index?: number;
  items: unknown[] | null;
}
