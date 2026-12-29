import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { test } from "vitest";
import { compileDocument } from "./compile.js";

test("requires an explicit query input", async (t) => {
  const { program, output } = await compileDocument(
    t,
    `
    @query(Versions.v0_1_0)
    @value("ready")
    scalar Status extends string;
  `,
  );
  assert.ok(
    program.diagnostics.some(({ message }) =>
      message.includes("A query requires @input."),
    ),
  );
  await assert.rejects(readFile(join(output, "Status.query.json")), {
    code: "ENOENT",
  });
});

test("rejects multiple input declarations on a query", async (t) => {
  const { program } = await compileDocument(
    t,
    `
    @query(Versions.v0_1_0)
    @input(string)
    @input(numeric)
    @value("ready")
    scalar Status extends string;
  `,
  );
  assert.ok(
    program.diagnostics.some(({ message }) =>
      message.includes("This target already declares a query input."),
    ),
  );
});

test("rejects raw strings and foreign enum members as grammar versions", async (t) => {
  const { program } = await compileDocument(
    t,
    `
    enum AppVersions { v0_1_0: "0.1.0" }
    @query("0.1.0")
    @input(string)
    model RawVersion {}

    @query(AppVersions.v0_1_0)
    @input(string)
    model ForeignVersion {}
  `,
  );
  assert.deepEqual(
    program.diagnostics.map(({ code }) => code),
    ["invalid-argument", "invalid-argument"],
  );
});

test("rejects incompatible slot types", async (t) => {
  const { program } = await compileDocument(
    t,
    `
    @query(Versions.v0_1_0)
    @input(unknown)
    model Inventory { @value(false) label: string; }
  `,
  );
  assert.ok(
    program.diagnostics.some(
      ({ code }) => code === "@common-query/core/invalid-slot",
    ),
  );
});

test("rejects recursive output models without an explicit value", async (t) => {
  const { program } = await compileDocument(
    t,
    `
    model Node { next?: Node; }

    @query(Versions.v0_1_0)
    @input(unknown)
    model Result { node: Node; }
  `,
  );
  assert.deepEqual(
    program.diagnostics.map(({ message }) => message),
    ["Recursive output model 'Node' needs an explicit @value."],
  );
});
