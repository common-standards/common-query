import assert from "node:assert/strict";
import { globSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { evaluateQuery } from "@common-query/runtime";
import {
  importQuery,
  compileQuery,
  suggest,
} from "../src/lib/playground/typespec.ts";
import { transforms } from "../src/lib/playground/transforms.ts";

const cwd = new URL("../../fixtures/evaluation/", import.meta.url);
const paths = globSync(["valid/*/*/*/query.json", "proposed/*/query.json"], {
  cwd,
});
assert.ok(paths.length);
for (const path of paths) {
  test("playground imports " + path, async () => {
    const read = (file: string) =>
      JSON.parse(
        readFileSync(new URL(file + ".json", new URL(path, cwd)), "utf8"),
      );
    const input = read("input");
    const saved = read("query");
    const source = importQuery(saved, { input });
    if (path.endsWith("/map-with-root-rate/query.json")) {
      assert.match(source, /Input\.rate/);
      assert.ok(!source.includes("$$INPUT.rate"));
    }
    const compiled = JSON.parse(await compileQuery(source));
    assert.deepEqual(compiled, saved);
    if (path.startsWith("proposed/")) {
      assert.throws(
        () => evaluateQuery(compiled, input, transforms),
        /Unsupported required feature: target-references/,
      );
    } else if (
      Object.keys(saved.requires?.transforms ?? {}).every((name) =>
        Object.hasOwn(transforms, name),
      )
    ) {
      assert.deepEqual(evaluateQuery(compiled, input, transforms), {
        present: true,
        value: read("output"),
      });
    }
  });
}

test("suggests input fields and compiles edits with diagnostics", async () => {
  const source = importQuery(
    { commonQueryVersion: "0.1.0", query: { $get: "sku" } },
    { input: { sku: "abc", price: 123 } },
  );
  const offset = source.indexOf("Input.sku") + 6;
  const { choices } = await suggest(source, offset);
  assert.deepEqual(
    choices.map((item) => item.label),
    ["price", "sku"],
  );
  assert.match(choices[0].detail, /Input.price: numeric/);
  const edited = source.replace("Input.sku", "Input.p");
  assert.deepEqual(
    (await suggest(edited, offset + 1)).choices.map((item) => item.label),
    ["price"],
  );
  const custom = "model Row { id: string; } alias Ref = Row.";
  assert.equal((await suggest(custom, custom.length)).choices[0].label, "id");
  assert.deepEqual(
    JSON.parse(await compileQuery(source.replace("Input.sku", "Input.price")))
      .query,
    { $get: "price" },
  );
  await assert.rejects(
    compileQuery(source.replace("Input.sku", "Input.missing")),
    /Line .*missing/,
  );
});

test("keeps escaped keys, strings and requirements without metadata", async () => {
  const saved = {
    commonQueryVersion: "0.1.0",
    requires: { features: ["sort"] },
    query: {
      $$name: "${notACodeReference}",
      model: { $literal: { $get: "abc" } },
      "a b": null,
    },
  };
  assert.deepEqual(JSON.parse(await compileQuery(importQuery(saved))), saved);
});
