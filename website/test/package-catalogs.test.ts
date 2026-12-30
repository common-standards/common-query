import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { fixtureExamples } from "../src/lib/catalog/examples.ts";
import { formats } from "../src/lib/catalog/formats.ts";
import { transforms } from "../src/lib/catalog/transforms.ts";

test("package catalogs link to an issue or existing source and tests for each language", () => {
  for (const entries of [formats, transforms]) {
    assert.equal(new Set(entries.map(({ id }) => id)).size, entries.length);
    for (const entry of entries) {
      assert.equal(
        new Set(entry.implementations.map(({ language }) => language)).size,
        3,
      );
      for (const implementation of entry.implementations) {
        if (implementation.status === "planned") {
          assert.ok(implementation.issue > 0, entry.id);
        } else {
          assert.ok(
            existsSync(`../${implementation.source}`),
            implementation.source,
          );
          assert.ok(
            existsSync(`../${implementation.test}`),
            implementation.test,
          );
        }
      }
    }
  }
});

test("fixture examples classify JSON shapes and omit keyword-shaped literal data", () => {
  assert.equal(
    new Set(fixtureExamples.map(({ id }) => id)).size,
    fixtureExamples.length,
  );
  const filtered = fixtureExamples.find(({ id }) => id === "filter-rows");
  assert.equal(filtered?.inputType, "array");
  assert.equal(filtered?.outputType, "array");
  assert.ok(filtered?.keywords.includes("$filter"));
  const typed = fixtureExamples.find(({ id }) => id === "decimal-comparisons");
  assert.ok(typed?.features.includes("typed-comparisons"));
});
