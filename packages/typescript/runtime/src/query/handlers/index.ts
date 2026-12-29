import { evaluateIs } from "./is.js";
import { evaluateAnd, evaluateNot, evaluateOr } from "./logic.js";
import { evaluateLiteral } from "./literal.js";
import { evaluateExists } from "./exists.js";
import { evaluateGet } from "./get.js";
import type { KeywordHandler } from "./context.js";

export const handlers = new Map<string, KeywordHandler>([
  ["$literal", evaluateLiteral],
  ["$exists", evaluateExists],
  ["$get", evaluateGet],
  ["$and", evaluateAnd],
  ["$is", evaluateIs],
  ["$not", evaluateNot],
  ["$or", evaluateOr],
]);
