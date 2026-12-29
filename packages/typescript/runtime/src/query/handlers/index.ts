import { evaluateIs } from "./is.js";
import { evaluateLiteral } from "./literal.js";
import { evaluateExists } from "./exists.js";
import { evaluateGet } from "./get.js";
import type { KeywordHandler } from "./context.js";

export const handlers = new Map<string, KeywordHandler>([
  ["$literal", evaluateLiteral],
  ["$exists", evaluateExists],
  ["$get", evaluateGet],
  ["$is", evaluateIs],
]);
