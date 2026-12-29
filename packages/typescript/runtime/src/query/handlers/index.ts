import { evaluateLiteral } from "./literal.js";
import type { KeywordHandler } from "./context.js";

export const handlers = new Map<string, KeywordHandler>([
  ["$literal", evaluateLiteral],
]);
