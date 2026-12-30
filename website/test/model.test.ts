import { argumentHints } from "../src/components/playground/model/language/arguments.ts";
import assert from "node:assert/strict";
import { globSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { evaluateQuery } from "@common-query/runtime";
import { ModelEditor } from "../src/components/playground/model/editor/component.ts";
import { describe } from "../src/components/playground/model/language/index.ts";
import { reorderExample } from "../src/components/playground/model/example.ts";
import { examples } from "../src/lib/playground/examples.ts";
import { compileQuery, importQuery } from "../src/lib/playground/typespec.ts";

function outline(input: unknown, document: unknown) {
  return new ModelEditor({
    ...describe(input, document),
    initialName: "Output",
    title: "Test",
    change() {},
    selectPanel() {},
    traceRoot: null,
  });
}

test("every shared fixture can be opened and its outline cells round-trip", () => {
  const cwd = new URL("../../fixtures/evaluation/", import.meta.url);
  const paths = globSync(["valid/*/*/*/query.json", "proposed/*/query.json"], {
    cwd,
  });
  assert.ok(paths.length);
  for (const path of paths) {
    const read = (file: string) =>
      JSON.parse(
        readFileSync(new URL(file + ".json", new URL(path, cwd)), "utf8"),
      );
    const editor = outline(read("input"), read("query"));
    const view = editor.renderVals();
    assert.ok(view.lines.length, path);
    for (const row of editor.rows(true)) {
      if (!row.close)
        assert.deepEqual(
          editor.read(row, row.text),
          row.e,
          path + " " + row.text,
        );
    }
  }
});

test("the reorder outline traces a filtered list and compiles as a typed model", async () => {
  const { input, query } = reorderExample;
  const editor = outline(input, query);
  const view = editor.renderVals();
  assert.equal(view.traceTitle, "Where lines comes from");
  assert.equal(view.body.length, 6);
  assert.equal(
    view.body.filter((row: { line: string }) => row.line === "line-through")
      .length,
    2,
  );
  const program = editor.program();
  assert.match(program, /StockItem\.quantity/);
  assert.match(program, /Input\.reorderAt/);
  assert.match(program, /Input\.suppliers/);
  assert.ok(!program.includes("$$INPUT"));
  assert.ok(
    !editor
      .rows(true)
      .some((row: { text?: string }) => row.text?.includes("$$INPUT")),
  );
  const compiled = JSON.parse(await compileQuery(program));
  assert.deepEqual(compiled, query);
  const result = evaluateQuery(compiled, input);
  assert.ok(result.present);
  assert.equal((result.value as { totalCost: number }).totalCost, 541);
});

test("whole-input references use typed expressions throughout the example catalog", () => {
  for (const { id, input, query } of examples) {
    const editor = outline(input, query);
    const sources = [
      editor.program(),
      importQuery(query, { input }),
      ...editor.rows(true).map((row) => row.text ?? ""),
    ];
    for (const source of sources)
      assert.ok(!source.includes('Get<"$$INPUT"'), id);
  }
});
test("whole arrays and scalar inputs compile with their input types", async () => {
  for (const [id, type] of [
    ["pluck-field-values", "InputItem[]"],
    ["double-numbers", "numeric[]"],
    ["like-code", "string"],
    ["halve", "numeric"],
  ]) {
    const { input, query } = examples.find((e) => e.id === id)!;
    const program = outline(input, query).program();
    assert.ok(program.includes("$$INPUT<" + type + ">"), program);
    assert.deepEqual(JSON.parse(await compileQuery(program)), query);
  }
});

test("parameter hints follow nested calls, quoted commas and unfinished arguments", () => {
  const text = 'Filter<Input.rows,\n  Is<Row.name, Op.eq, "a,b">>';
  const hints = argumentHints(text);
  assert.deepEqual(
    hints.map((h) => h.name),
    ["items", "where", "left", "operator", "right"],
  );
  assert.deepEqual(
    hints.map((h) => text[h.offset]),
    ["I", "I", "R", "O", '"'],
  );
  assert.deepEqual(
    argumentHints("If<And<[true, false]>, Literal<#{a: 1, b: 2}>, >").map(
      (h) => h.name,
    ),
    ["condition", "then", "else"],
  );
});

test("single-parameter templates omit argument hints", () => {
  assert.deepEqual(argumentHints("$$INPUT<Input>"), []);
  assert.deepEqual(
    argumentHints("Round<Sum<$$INPUT<numeric[]>>, 2>").map((hint) => hint.name),
    ["value", "places"],
  );
});

test("collapsing a focused multiline value keeps focus and folds its preview", () => {
  const editor = outline(reorderExample.input, reorderExample.query);
  const row = editor
    .rows(true)
    .find((row) => !row.close && row.text.includes("Filter<"));
  assert.ok(row && !row.close);
  editor.state = {
    ...editor.state,
    at: row.path,
    col: "v",
    shut: { ["v" + row.id]: true },
  };
  const collapsed = editor
    .rows(true)
    .find((item) => !item.close && item.id === row.id);
  assert.ok(collapsed && !collapsed.close && collapsed.fv);
  assert.deepEqual(editor.state.at, row.path);
  assert.equal(editor.state.col, "v");
});

test("typed sort keys print as By templates and compile to the same query", async () => {
  const input = [{ amount: "10", due: "2026-03-01" }];
  const query = {
    commonQueryVersion: "0.1.0",
    query: {
      $sort: {
        items: { $get: "$$INPUT" },
        by: [
          { value: { $get: "due" }, order: "desc", as: "date" },
          { value: { $get: "amount" }, as: "decimal" },
        ],
      },
    },
    requires: { features: ["typed-comparisons"] },
  };
  const program = outline(input, query).program();
  assert.match(program, /\.due, "desc", "date">/);
  assert.match(program, /\.amount, As = "decimal">/);
  assert.deepEqual(JSON.parse(await compileQuery(program)), query);
});
