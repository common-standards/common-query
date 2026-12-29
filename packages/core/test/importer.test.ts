import assert from "node:assert/strict";
import { globSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { test } from "vitest";
import { importQuery } from "@common-query/core/importer";
import { compileDocument } from "./compile.js";

const cwd = new URL("../../../fixtures/evaluation/", import.meta.url);
for (const path of globSync(
  ["valid/*/*/*/query.json", "proposed/*/query.json"],
  { cwd },
)) {
  test("round trips " + path, async (t) => {
    const json = readFileSync(new URL(path, cwd), "utf8");
    const source = importQuery(json);
    assert.ok(!source.includes('Get<"$$INPUT"'), path);
    const { program, output } = await compileDocument(t, source, true);
    assert.deepEqual(
      program.diagnostics.map((d) => d.message),
      [],
      source,
    );
    assert.deepEqual(
      JSON.parse(readFileSync(join(output, readdirSync(output)[0]), "utf8")),
      JSON.parse(json),
    );
  });
}
test("uses sample fields and rejects invalid documents", () => {
  const doc = { commonQueryVersion: "0.1.0", query: { $get: "sku" } };
  assert.match(
    importQuery(doc, { input: { sku: "abc" } }),
    /@value\(Input.sku\)/,
  );
  assert.throws(
    () => importQuery({ ...doc, commonQueryVersion: "9.0.0" }),
    /0.1.0/,
  );
  assert.throws(() => importQuery({ ...doc, query: { $bad: 1 } }), /Invalid/);
});
