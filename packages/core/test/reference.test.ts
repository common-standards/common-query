import { readFileSync } from "node:fs";
import { expect, test } from "vitest";

test("reference links resolve against the generated schema", () => {
  const manifest = new URL("../dist/reference.json", import.meta.url);
  const { schema, expressions } = JSON.parse(readFileSync(manifest, "utf8"));
  const document = new URL(schema, manifest);
  const { $defs } = JSON.parse(readFileSync(document, "utf8"));
  for (const { name, schemaRef } of expressions) {
    const ref = new URL(schemaRef, manifest);
    const definition = ref.hash.slice("#/$defs/".length);
    ref.hash = "";
    expect(ref.href).toBe(document.href);
    expect($defs[definition].properties).toHaveProperty(name);
  }
});

test("field accepts the path directly", () => {
  const { expressions } = JSON.parse(
    readFileSync(new URL("../dist/reference.json", import.meta.url), "utf8"),
  );
  expect(expressions).toContainEqual(
    expect.objectContaining({
      name: "$get",
      argumentStyle: "direct",
      arguments: {
        value: expect.objectContaining({
          type: "string",
          required: true,
          strategy: "literal",
        }),
      },
    }),
  );
});
