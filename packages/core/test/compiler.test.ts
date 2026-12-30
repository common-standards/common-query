import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { test } from "vitest";
import { compileDocument } from "./compile.js";

test("compiles the shared inventory query", async (t) => {
  const { program, output } = await compileDocument(
    t,
    `
    using CommonQuery.Expr;
    model Variant { label: string; }
    model Input { sku: string; bin?: string; variants: Variant[]; }
    @query(Versions.v0_1_0, #{title: "Inventory field selection", version: "2.0.0"})
    @input(Input)
    model Output {
      @value(Input.sku)
      code: string;

      @value(If<Exists<Input.bin>, Input.bin>)
      location?: string;

      @value(Each<Input.variants, Variant.label>)
      labels: string[];
    }
  `,
  );
  assert.deepEqual(
    program.diagnostics.map(({ code, message }) => ({ code, message })),
    [],
  );
  const document = JSON.parse(
    await readFile(join(output, "Output.query.json"), "utf8"),
  );
  const fixture = JSON.parse(
    await readFile(
      new URL(
        "../../../fixtures/evaluation/valid/object/object/inventory/query.json",
        import.meta.url,
      ),
      "utf8",
    ),
  );
  assert.deepEqual(document, fixture);
});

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

test("composes typed collection expressions", async (t) => {
  const { program, output } = await compileDocument(
    t,
    `
    using CommonQuery.Expr;
    model Row { ready: boolean; score: int32; }
    model Input { items: Row[]; flags: boolean[]; }
    alias Ready = Filter<Input.items, Row.ready>;
    @query(Versions.v0_1_0)
    @input(Input)
    model Output {
      @value(Sort<Ready, Row.score, "desc">)
      items: Row[];

      @value(Count<Ready>)
      count: numeric;

      @value(Or<Each<Input.items, Row.ready>>)
      anyReady: boolean;

      @value(And<Input.flags>)
      allFlags: boolean;

      @value(And<[true, false]>)
      both: boolean;
    }
  `,
  );
  assert.deepEqual(
    program.diagnostics.map(({ message }) => message),
    [],
  );
  const filtered = {
    $filter: { items: { $get: "items" }, where: { $get: "ready" } },
  };
  const read = async (file: string) =>
    JSON.parse(await readFile(join(output, file), "utf8"));
  assert.deepEqual(await read("Output.query.json"), {
    commonQueryVersion: "0.1.0",
    query: {
      items: {
        $sort: {
          items: filtered,
          by: [{ value: { $get: "score" }, order: "desc" }],
        },
      },
      count: { $count: filtered },
      anyReady: {
        $or: {
          $each: { items: { $get: "items" }, return: { $get: "ready" } },
        },
      },
      allFlags: { $and: { $get: "flags" } },
      both: { $and: [true, false] },
    },
  });
});

test("rejects known invalid collection operands and item references", async (t) => {
  const { program } = await compileDocument(
    t,
    `
    using CommonQuery.Expr;
    model Row { label: string; }
    model Input { items: Row[]; labels: string[]; }
    model Other { outside: boolean; }
    model Output {
      @query(Versions.v0_1_0)
      @input(Input) @value(Count<false>) count: numeric;
      @query(Versions.v0_1_0)
      @input(Input) @value(Filter<Input.items, Row.label>) filtered: Row[];
      @query(Versions.v0_1_0)
      @input(Input) @value(Filter<Input.items, Other.outside>) wrongScope: Row[];
      @query(Versions.v0_1_0)
      @input(Input) @value(Or<Each<Input.items, Row.label>>) mapped: boolean;
      @query(Versions.v0_1_0)
      @input(Input) @value(And<[true, "no"]>) tuple: boolean;
      @query(Versions.v0_1_0)
      @input(Input) @value(Or<Input.labels>) list: boolean;
    }
  `,
  );
  assert.deepEqual(
    program.diagnostics.map(({ message }) => message),
    [
      "Count needs a list expression.",
      "Filter needs a boolean predicate.",
      "Collection expression references a field outside the item model.",
      "Or needs boolean list items.",
      "And needs boolean list items.",
      "Or needs boolean list items.",
    ],
  );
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

test("checks source ownership and destination types and cardinality", async (t) => {
  const { program } = await compileDocument(
    t,
    `
    using CommonQuery.Expr;
    model Row { label: string; labels: string[]; }
    model Other { label: string; }
    model Result {
      @query(Versions.v0_1_0)
      @input(Row) @value(Other.label) outside: string;
      @query(Versions.v0_1_0)
      @input(Row) @value(Row.label) wrongType: numeric;
      @query(Versions.v0_1_0)
      @input(Row) @value(Row.labels) manyToOne: string;
      @query(Versions.v0_1_0)
      @input(Row) @value(Row.label) oneToMany: string[];
      @query(Versions.v0_1_0)
      @input(Row[])
      @value(Each<$$INPUT<Row[]>>)
      wrongItemType: { @value(Row.label) label: numeric }[];
    }
  `,
  );
  assert.deepEqual(
    program.diagnostics.map(({ message }) => message),
    [
      "Get reference does not belong to the query source model.",
      "Expression type does not fit the query output.",
      "A list expression requires a list target.",
      "Expression type does not fit the query output.",
      "Expression type does not fit the query output.",
    ],
  );
});

test("maps sub-model fields in array item scope and honors explicit values", async (t) => {
  const { program, output } = await compileDocument(
    t,
    `
    using CommonQuery.Expr;
    model Row { name: string; address: { zip: string }; }
    model Details {
      @value(Row.name) label: string;
      @value(Row.address) address: { zip: string };
    }

    @query(Versions.v0_1_0)
    @input(Row[])
    @value(Each<$$INPUT<Row[]>>)
    model Result is { details: Details }[];
  `,
  );
  assert.deepEqual(
    program.diagnostics.map(({ message }) => message),
    [],
  );
  assert.deepEqual(
    JSON.parse(await readFile(join(output, "Result.query.json"), "utf8")),
    {
      commonQueryVersion: "0.1.0",
      query: {
        $each: {
          items: { $get: "$$INPUT" },
          return: {
            details: {
              label: { $get: "name" },
              address: { $get: "address" },
            },
          },
        },
      },
    },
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

test("rejects an array projection whose fields belong to a different input item", async (t) => {
  const { program } = await compileDocument(
    t,
    `
    using CommonQuery.Expr;
    model Row { name: string; }
    model Other { name: string; }

    @query(Versions.v0_1_0)
    @input(Row[])
    @value(Each<$$INPUT<Row[]>>)
    model Result is {
      @value(Other.name) label: string;
    }[];
  `,
  );
  assert.deepEqual(
    program.diagnostics.map(({ message }) => message),
    ["Get reference does not belong to the query source model."],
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

test("typed comparisons and sort keys diagnose incompatible operands", async (t) => {
  const { program } = await compileDocument(
    t,
    `
    using CommonQuery.Expr;
    model Row { flag: boolean; day: plainDate; at: utcDateTime; }
    @query(Versions.v0_1_0) @input(Row)
    @value(Is<Row.at, Op.eq, "2026-12-18", As.date>)
    scalar InstantAsDate extends boolean;

    @query(Versions.v0_1_0) @input(Row)
    @value(Is<Row.day, Op.eq, "2026-12-18T00:00:00Z", As.datetime>)
    scalar DateAsInstant extends boolean;

    @query(Versions.v0_1_0) @input(Row)
    @value(Is<Row.day, Op.in, ["2026-02-28", "2026-02-29"], As.date>)
    scalar ImpossibleDate extends boolean;

    @query(Versions.v0_1_0) @input(Row)
    @value(Is<Row.at, Op.eq, "2026-12-18T00:00:00", As.datetime>)
    scalar NoOffset extends boolean;

    @query(Versions.v0_1_0) @input(Row)
    @value(Is<Row.day, Op.like, "2026-%", As.date>)
    scalar Pattern extends boolean;

    @query(Versions.v0_1_0) @input(Row[])
    @value(Sort<$$INPUT<Row[]>, [By<Row.flag, As = As.date>]>)
    model SortKey is Row[];
    `,
  );
  assert.deepEqual(
    program.diagnostics.map((d) => d.message),
    [
      "Date comparisons need plainDate or string operands.",
      "Datetime comparisons need utcDateTime, offsetDateTime, or string operands.",
      "Date comparison requires a calendar date such as 2026-12-18.",
      "Datetime comparison requires a timestamp with an offset or Z.",
      "Typed comparisons do not support like.",
      "Date comparisons need plainDate or string operands.",
    ],
  );
});

test("DecimalString fields compare and sort as decimals by default", async (t) => {
  const { program, output } = await compileDocument(
    t,
    `
    using CommonQuery.Expr;
    scalar Money extends DecimalString;
    model Row { amount: Money | null; limit: DecimalString; name: string; }
    model Input { rows: Row[]; allowed: DecimalString[]; amount: Money; code: string; }
    @query(Versions.v0_1_0)
    @input(Input)
    model Result {
      @value(Is<Input.amount, Op.gt, 1000>) large: boolean;
      @value(Is<"5", Op.in, Input.allowed, As = As.decimal>) member: boolean;
      @value(Is<If<true, Input.amount, "0">, Op.eq, 0>) branch: boolean;
      @value(Is<Input.amount, Op.in, [null, ""]>) blank: boolean;
      @value(Is<Input.amount, Op.eq, "">) empty: boolean;
      @value(Is<Input.amount, Op.like, "%.00">) pattern: boolean;
      @value(Is<Input.code, Op.eq, "5">) text: boolean;
      @value(Each<Sort<Input.rows, Row.amount, "desc">, Row.name>) rows: string[];
      @value(Sort<Input.allowed>) allowed: DecimalString[];
      @value(Input.amount) copied: string;
    }
    `,
  );
  assert.deepEqual(
    program.diagnostics.map((d) => d.message),
    [],
  );
  const [file] = readdirSync(output);
  const { query } = JSON.parse(readFileSync(join(output, file), "utf8"));
  const as = (name: string) => query[name].$is.as;
  assert.deepEqual(["large", "member", "branch"].map(as), [
    "decimal",
    "decimal",
    "decimal",
  ]);
  assert.deepEqual(["blank", "empty", "pattern", "text"].map(as), [
    undefined,
    undefined,
    undefined,
    undefined,
  ]);
  assert.deepEqual(query.rows.$each.items.$sort.by, [
    { value: { $get: "amount" }, order: "desc", as: "decimal" },
  ]);
  assert.deepEqual(query.allowed.$sort.by, [
    { value: { $get: "$$CURRENT" }, as: "decimal" },
  ]);
});

test("DecimalString fields reject other interpretations and invalid text", async (t) => {
  const { program } = await compileDocument(
    t,
    `
    using CommonQuery.Expr;
    model Row { amount: DecimalString; }
    @query(Versions.v0_1_0) @input(Row)
    @value(Is<Row.amount, Op.eq, "2026-12-18", As.date>)
    scalar Conflict extends boolean;

    @query(Versions.v0_1_0) @input(Row)
    @value(Is<Row.amount, Op.gt, "1,000">)
    scalar InvalidText extends boolean;

    @query(Versions.v0_1_0) @input(Row)
    @value(Is<Row.amount, Op.gt, "1e3">)
    scalar ExponentText extends boolean;
    `,
  );
  assert.deepEqual(
    program.diagnostics.map((d) => d.message),
    [
      "DecimalString values compare as decimal. Remove the interpretation or use As.decimal.",
      "Decimal comparison requires a valid decimal string.",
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
