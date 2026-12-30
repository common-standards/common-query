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

test("emits calculated field dependencies from the output root", async (t) => {
  const { program, output } = await compileDocument(
    t,
    `
    model Row { sku: string; }
    @query(Versions.v0_1_0, #{}, #{features: #["target-references"]})
    @input(Row)
    model Inventory {
      @value(Row.sku) code: string;
      @value(Inventory.code) label: string;
    }
  `,
  );
  assert.deepEqual(
    program.diagnostics.map(({ code, message }) => ({ code, message })),
    [],
  );
  assert.deepEqual(
    JSON.parse(await readFile(join(output, "Inventory.query.json"), "utf8")),
    {
      commonQueryVersion: "0.1.0",
      metadata: {},
      requires: { features: ["target-references"] },
      query: {
        code: { $get: "sku" },
        label: { $get: "$$TARGET.code" },
      },
    },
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

test("rejects cycles between output fields", async (t) => {
  const { program, output } = await compileDocument(
    t,
    `
    @query(Versions.v0_1_0)
    @input(unknown)
    model Inventory {
      @value(Inventory.second) first: string;
      @value(Inventory.first) second: string;
    }
  `,
  );
  assert.ok(
    program.diagnostics.some(({ message }) =>
      message.includes("Query output cycle"),
    ),
  );
  await assert.rejects(readFile(join(output, "Inventory.query.json")), {
    code: "ENOENT",
  });
});

test("rejects a typed property path with a member from a different model", async (t) => {
  const { program } = await compileDocument(
    t,
    `
    using CommonQuery.Expr;
    model CatalogItem { name: string; }
    model Other { name: string; }
    model Entry { item: CatalogItem; }

    @query(Versions.v0_1_0)
    @input(Entry)
    @value(Path<[Entry.item, Other.name]>)
    scalar DisplayName extends string;
  `,
  );
  assert.deepEqual(
    program.diagnostics.map(({ message }) => message),
    ["Path member must belong to the source model."],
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

test("checks registered transform call types", async (t) => {
  const { program } = await compileDocument(
    t,
    `
    using CommonQuery.Expr;
    enum Text {
      @transform(string, { times: integer })
      repeat,
    }

    @transforms(Text)
    namespace Output {
      @query(Versions.v0_1_0)
      @input(numeric)
      @value(Transform<Text.repeat, $$INPUT<numeric>, #{ times: 2 }>)
      scalar WrongInput extends string;

      @query(Versions.v0_1_0)
      @input(string)
      @value(Transform<Text.repeat, $$INPUT<string>, #{ times: "two" }>)
      scalar WrongParams extends string;

      @query(Versions.v0_1_0)
      @input(string)
      @value(Transform<"unregistered", $$INPUT<string>>)
      scalar UnknownTransform extends string;
    }
  `,
  );
  assert.deepEqual(
    program.diagnostics.map(({ message }) => message),
    [
      "Transform 'repeat' input does not match its declaration.",
      "Transform 'repeat' parameters do not match its declaration.",
      "Transform 'unregistered' has no registered declaration.",
    ],
  );
});

test("decimal comparisons diagnose known incompatible operands", async (t) => {
  const { program } = await compileDocument(
    t,
    `
    using CommonQuery.Expr;
    model Input { flag: boolean; }
    @query(Versions.v0_1_0)
    @input(Input)
    @value(Is<Input.flag, Op.gt, 0, As.decimal>)
    scalar InvalidType extends boolean;

    @query(Versions.v0_1_0)
    @input(Input)
    @value(Is<"invalid", Op.eq, 0, As.decimal>)
    scalar InvalidLiteral extends boolean;
    `,
  );
  assert.deepEqual(
    program.diagnostics.map((d) => d.message),
    [
      "Decimal comparisons need numeric or string operands.",
      "Decimal comparison requires a valid decimal string.",
    ],
  );
});

test("lookup authoring accepts a dynamic table and else expression", async (t) => {
  const { program, output } = await compileDocument(
    t,
    `
    using CommonQuery.Expr;
    model Input { code: string; labels: Record<string>; fallback: string; }
    @query(Versions.v0_1_0)
    @input(Input)
    @value(Lookup<Input.code, Input.labels, Input.fallback>)
    scalar Label extends string;
    `,
  );
  assert.deepEqual(
    program.diagnostics.map((d) => d.message),
    [],
  );
  const document = JSON.parse(
    await readFile(join(output, "Label.query.json"), "utf8"),
  );
  assert.deepEqual(document.query, {
    $lookup: {
      value: { $get: "code" },
      in: { $get: "labels" },
      else: { $get: "fallback" },
    },
  });
});
