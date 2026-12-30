import assert from "node:assert/strict";
import { globSync, readdirSync, readFileSync } from "node:fs";
import { test } from "vitest";
import {
  schema,
  validateExpression,
  validateQuery,
  validator,
} from "./schema.js";

type ExpressionFixture = { sample: Record<string, unknown> };

const fixtureRoot = new URL("../../../fixtures/", import.meta.url);
for (const [pattern, valid] of [
  ["schema/valid/*.json", true],
  ["schema/invalid/*.json", false],
] as const) {
  const paths = globSync(pattern, { cwd: fixtureRoot }).sort();
  assert.ok(paths.length, `Expected at least one fixture matching ${pattern}`);

  for (const path of paths) {
    test(`the schema checks ${path}`, () => {
      const query: unknown = JSON.parse(
        readFileSync(new URL(path, fixtureRoot), "utf8"),
      );
      if (/\/(array|word)-at-root\.json$/.test(path)) {
        assert.ok(!validateQuery(query), "A saved query requires an envelope");
        assert.ok(validateQuery({ commonQueryVersion: "0.1.0", query }));
        return;
      }
      assert.equal(
        validateExpression(query),
        valid,
        validator.errorsText(validateExpression.errors),
      );
    });
  }
}

const wordFixtures = new URL(
  "../../../fixtures/schema/valid/",
  import.meta.url,
);
const samples = Object.fromEntries(
  readdirSync(wordFixtures, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".json"))
    .map(({ name: file }) => {
      const name = file.slice(0, -".json".length);
      const path = new URL(file, wordFixtures);
      const fixture: ExpressionFixture = JSON.parse(readFileSync(path, "utf8"));
      return [name, fixture.sample] as const;
    }),
);
test("the fixture inventory includes every word in the generated vocabulary", () => {
  const schemaWords = Object.values(schema.$defs)
    .flatMap((definition) => Object.keys(definition.properties ?? {}))
    .filter((name) => name.startsWith("$"))
    .sort();
  const fixtureWords = Object.entries(samples)
    .map(([name, sample]) => {
      const word = `$${name}`;
      assert.deepEqual(Object.keys(sample), [word]);
      const malformedFixture = new URL(
        `../../../fixtures/schema/invalid/${name}.json`,
        import.meta.url,
      );
      const malformed: ExpressionFixture = JSON.parse(
        readFileSync(malformedFixture, "utf8"),
      );
      assert.ok(Object.hasOwn(malformed.sample, word));
      return word;
    })
    .sort();
  assert.deepEqual(fixtureWords, schemaWords);
});
