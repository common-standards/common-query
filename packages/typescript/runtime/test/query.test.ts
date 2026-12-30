import assert from "node:assert/strict";
import { globSync, readFileSync } from "node:fs";
import { test } from "vitest";
import { evaluateQuery } from "../dist/index.js";

const fixtures = new URL(
  "../../../../fixtures/evaluation/valid/",
  import.meta.url,
);
const cases = globSync("*/*/*/query.json", { cwd: fixtures }).sort();
assert.ok(cases.length, "Expected shared query fixtures");
for (const path of cases) {
  const name = path.slice(0, -"/query.json".length);
  test(`runs shared query: ${name}`, () => {
    const directory = new URL(`${name}/`, fixtures);
    const read = (role: string): unknown =>
      JSON.parse(readFileSync(new URL(`${role}.json`, directory), "utf8"));
    assert.deepEqual(evaluateQuery(read("query"), read("input")), {
      present: true,
      value: read("output"),
    });
  });
}

test("evaluation accepts a root array", () => {
  assert.deepEqual(
    evaluateQuery(
      { commonQueryVersion: "0.1.0", query: { $get: "$$INPUT[0]" } },
      ["A123"],
    ),
    {
      present: true,
      value: "A123",
    },
  );
});

test("evaluation distinguishes missing and null results", () => {
  assert.deepEqual(
    evaluateQuery({ commonQueryVersion: "0.1.0", query: { $get: "sku" } }, {}),
    { present: false },
  );
  assert.deepEqual(
    evaluateQuery(
      { commonQueryVersion: "0.1.0", query: { $get: "sku" } },
      { sku: null },
    ),
    {
      present: true,
      value: null,
    },
  );
});

const invalid = new URL(
  "../../../../fixtures/evaluation/invalid/",
  import.meta.url,
);
for (const path of globSync("*.json", { cwd: invalid }).sort()) {
  test(`rejects invalid evaluation: ${path}`, () => {
    const fixture = JSON.parse(readFileSync(new URL(path, invalid), "utf8"));
    assert.throws(
      () => evaluateQuery(fixture.query, fixture.input),
      (error: Error) => error.message.toLowerCase().includes(fixture.error),
    );
  });
}
