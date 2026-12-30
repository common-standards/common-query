import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { sdks } from "../src/lib/catalog/sdks.ts";
import { matchesFilters } from "../src/lib/catalog/search.ts";

test("SDK catalog entries have unique IDs and link to their source or issue", () => {
  assert.equal(new Set(sdks.map(({ id }) => id)).size, sdks.length);
  for (const sdk of sdks) {
    if (sdk.status === "planned") {
      assert.ok(Number.isInteger(sdk.issue) && sdk.issue > 0, sdk.id);
    } else {
      assert.ok(existsSync(`../${sdk.source.directory}`), sdk.source.directory);
      const testFile = `${sdk.source.directory}/${sdk.source.test}`;
      assert.ok(existsSync(`../${testFile}`), testFile);
    }
  }
});

test("catalog filters use exact values and combine active filters", () => {
  const json = { format: ["json"], language: ["typescript", "python"] };
  const ndjson = { format: ["ndjson"], language: ["typescript"] };
  const selected = { format: "json", language: "typescript" };
  assert.equal(matchesFilters(json, selected), true);
  assert.equal(matchesFilters(ndjson, selected), false);
  assert.equal(matchesFilters(json, { ...selected, language: "go" }), false);
  assert.equal(matchesFilters(json, { format: "", language: "" }), true);
});
