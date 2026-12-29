import { test, expect } from "vitest";
import { evaluateQuery } from "../dist/index.js";

function run(query: unknown, input: unknown = {}) {
  return evaluateQuery({ commonQueryVersion: "0.1.0", query }, input);
}
test("literal dollar keys do not change scope", () => {
  expect(
    run(
      { $$result: { $get: "query.$field" }, other: { $get: "query.$$INPUT" } },
      { query: { $field: 1, $$INPUT: 2 } },
    ),
  ).toEqual({ present: true, value: { $result: 1, other: 2 } });
});
