import assert from "node:assert/strict";
import { test } from "node:test";
import { handlers } from "../../packages/typescript/runtime/dist/query/handlers/index.js";
import { groups } from "../src/lib/catalog/expressions.ts";
import { proposedKeywords } from "../src/lib/catalog/proposed.ts";
import { matches } from "../src/lib/catalog/search.ts";

test("every registered handler has exactly one catalog entry", () => {
  const names = groups.flatMap((group) =>
    group.entries
      .filter(({ status }) => status === "available")
      .map((entry) => entry.name),
  );
  assert.deepEqual(names.sort(), [...handlers.keys()].sort());
});

test("catalog search combines terms across names, categories and arguments", () => {
  const search = (query: string) =>
    groups.flatMap((group) =>
      group.entries
        .filter((entry) =>
          matches(
            [group.title, entry.name, entry.description, entry.keywords].join(
              " ",
            ),
            query,
          ),
        )
        .map((entry) => entry.name),
    );
  assert.deepEqual(search("  COLLECTIONS  where "), ["$filter"]);
  assert.deepEqual(search("$round places"), ["$round"]);
  assert.deepEqual(search("no-such-word"), []);
  assert.equal(search("").length, handlers.size + proposedKeywords.length);
});

test("proposed keywords have distinct issue numbers and examples, and no handlers", () => {
  assert.equal(
    new Set(proposedKeywords.map(({ name }) => name)).size,
    proposedKeywords.length,
  );
  assert.equal(
    new Set(proposedKeywords.map(({ issue }) => issue)).size,
    proposedKeywords.length,
  );
  for (const entry of proposedKeywords) {
    assert.equal(handlers.has(entry.name), false, entry.name);
    assert.ok(entry.issue > 0, entry.name);
    assert.ok(
      JSON.stringify(entry.query).includes(JSON.stringify(entry.name) + ":"),
      entry.name,
    );
  }
});
