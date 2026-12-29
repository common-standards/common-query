import assert from "node:assert/strict";
import { globSync, readFileSync } from "node:fs";
import { test } from "vitest";
import { validateQuery, validator } from "./schema.js";

interface SavedFixture {
  commonQueryVersion: string;
  metadata: { title: string };
  requires?: {
    features?: string[];
  };
  query: unknown;
}

const fixtures = new URL(
  "../../../fixtures/evaluation/valid/",
  import.meta.url,
);
const paths = globSync("*/*/*/query.json", { cwd: fixtures }).sort();
assert.ok(paths.length, "Expected at least one saved query fixture");

for (const path of paths) {
  test(`the saved query schema checks ${path}`, () => {
    const saved: SavedFixture = JSON.parse(
      readFileSync(new URL(path, fixtures), "utf8"),
    );
    assert.equal(saved.commonQueryVersion, "0.1.0");
    assert.ok(saved.metadata.title);
    assert.ok(validateQuery(saved), validator.errorsText(validateQuery.errors));
  });
}

test("the public schema accepts general root expressions and optional declarations", () => {
  for (const query of [null, false, 0, "", [], { $get: "$$INPUT" }]) {
    assert.ok(
      validateQuery({
        query,
        commonQueryVersion: "0.1.0-rc.1+build.02",
        metadata: { application: { title: "Example" } },
        requires: {
          features: ["filter"],
        },
        futureMetadata: ["allowed"],
      }),
      validator.errorsText(validateQuery.errors),
    );
  }
});

test("the public schema rejects malformed saved queries", () => {
  for (const query of [
    { query: null },
    { version: "0.1.0", query: null },
    { commonQueryVersion: "0.1.0" },
    ...["v0.1.0", "0.1", "00.1.0", "0.1.0-01", "0.1.0\n"].map(
      (commonQueryVersion) => ({
        commonQueryVersion,
        query: null,
      }),
    ),
    { commonQueryVersion: "0.1.0", query: { $unknown: true } },
    { commonQueryVersion: "0.1.0", query: null, metadata: [] },
    {
      commonQueryVersion: "0.1.0",
      query: null,
      requires: { features: [false] },
    },
  ]) {
    assert.equal(validateQuery(query), false, JSON.stringify(query));
  }
});
