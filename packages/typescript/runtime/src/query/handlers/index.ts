import { evaluateLookup } from "./lookup.js";
import { evaluateIs } from "./is.js";
import { evaluateAnd, evaluateNot, evaluateOr } from "./logic.js";
import { evaluateTransform } from "./transform.js";
import { evaluateLiteral } from "./literal.js";
import { evaluateExists } from "./exists.js";
import { evaluateGet } from "./get.js";
import { evaluateIf } from "./if.js";
import type { KeywordHandler } from "./context.js";

export const handlers = new Map<string, KeywordHandler>([
  ["$literal", evaluateLiteral],
  ["$exists", evaluateExists],
  ["$get", evaluateGet],
  ["$if", evaluateIf],
  ["$and", evaluateAnd],
  ["$is", evaluateIs],
  ["$lookup", evaluateLookup],
  ["$not", evaluateNot],
  ["$or", evaluateOr],
  ["$transform", evaluateTransform],
]);
