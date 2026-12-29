import assert from "node:assert/strict";
import { test } from "node:test";
import { formatSource } from "../src/components/playground/format.ts";

test("format input and query JSON using playground layout", async () => {
  assert.equal(
    await formatSource('{"items":[1,2]}', false),
    '{\n  "items": [1, 2]\n}',
  );
  await assert.rejects(formatSource('{"items":', false));
});
test("format TypeSpec using the compiler and reject unfinished syntax", async () => {
  assert.equal(
    await formatSource("model Foo{a:string;}", true),
    "model Foo {\n  a: string;\n}\n",
  );
  await assert.rejects(formatSource("model Foo{", true));
});
