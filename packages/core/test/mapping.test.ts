import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { expect, test } from "vitest";
import { compileDocument } from "./compile.js";

test("two aliases of a shared model retain their own paths and presence", async (t) => {
  const { program, output } = await compileDocument(
    t,
    `
using CommonQuery.Expr;
model Address { city: string; }
model Input { home: Address; work?: Address | null; }
model Card { kind: "address"; @value(Address.city) label: string; }
alias HomeCity = Path<[Input.home, Address.city]>;
@query(Versions.v0_1_0) @input(Input)
model Output {
  @value(Input.home) home: Card;
  @value(Input.work) work?: Card | null;
  @value(HomeCity) city: string;
}
`,
  );
  expect(program.diagnostics.map((d) => d.message)).toEqual([]);
  const { query } = JSON.parse(
    await readFile(join(output, "Output.query.json"), "utf8"),
  );
  expect(query.home).toEqual({ kind: "address", label: { $get: "home.city" } });
  expect(query.city).toEqual(query.home.label);
  expect(query.work.$if.condition).toEqual({ $exists: { $get: "work" } });
  expect(query.work.$if.then.$if.else.label).toEqual({ $get: "work.city" });
});

test("infers root fields across collection templates and nested array projections", async (t) => {
  const { program, output } = await compileDocument(
    t,
    `
using CommonQuery.Expr;
model Part { threshold: numeric; }
model Row { threshold: numeric; parts: Part[]; }
model Source { rows: Row[]; threshold: numeric; enabled: boolean; }
@query(Versions.v0_1_0) @input(Source)
model Output {
  @value(Filter<Source.rows, Source.enabled>) enabledRows: Row[];
  @value(Sort<Source.rows, Source.threshold>) sorted: Row[];
  @value(Each<Source.rows, Subtract<Source.threshold, Row.threshold>>) delta: numeric[];
  @value(Source.rows) rows: {
    @value(Row.parts) parts: {
      @value(Part.threshold) local: numeric;
      @value(Source.threshold) root: numeric;
      @value($$INPUT<Source.threshold>) explicit: numeric;
    }[];
  }[];
}
`,
  );
  expect(program.diagnostics.map((d) => d.message)).toEqual([]);
  const { query } = JSON.parse(
    await readFile(join(output, "Output.query.json"), "utf8"),
  );
  const root = { $get: "$$INPUT.threshold" },
    local = { $get: "threshold" };
  expect(query.enabledRows.$filter.where).toEqual({ $get: "$$INPUT.enabled" });
  expect(query.sorted.$sort.by).toEqual([{ value: root }]);
  expect(query.delta.$each.return).toEqual({
    $subtract: { value: root, minus: local },
  });
  expect(query.rows.$each.return.parts.$each.return).toEqual({
    local,
    root,
    explicit: root,
  });
});

test("recursive items prefer local fields and allow explicit root selection", async (t) => {
  const { program, output } = await compileDocument(
    t,
    `
 using CommonQuery.Expr;
 model Row { name: string; children: Row[]; }
 @query(Versions.v0_1_0) @input(Row)
 model Output {
   @value(Row.children) rows: {
     @value(Row.name) local: string;
     @value($$INPUT<Row.name>) root: string;
   }[];
 }
 `,
  );
  expect(program.diagnostics.map((d) => d.message)).toEqual([]);
  const { query } = JSON.parse(
    await readFile(join(output, "Output.query.json"), "utf8"),
  );
  expect(query.rows.$each.return).toEqual({
    local: { $get: "name" },
    root: { $get: "$$INPUT.name" },
  });
});
