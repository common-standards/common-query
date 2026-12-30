import type { Row, Suggestion } from "./types.ts";
import { get, isObj, put } from "../language/tree.ts";
import { PAINT, OPS, MAKE } from "../language/templates.ts";
import { layout, nextHole } from "../language/layout.ts";
import { short } from "../language/evaluate.ts";
import type { ModelEditor } from "./component.ts";
export function place(
  this: ModelEditor,
  row: Row,
  before: string,
  after: string,
  hole = true,
) {
  let t = layout(before + "\u0001" + after),
    c = t.indexOf("\u0001");
  t = t.replace("\u0001", "");
  const next = hole ? nextHole(t, c) : -1;
  if (next >= 0) c = next;
  this.want = { id: row.id, col: "v", caret: c };
  this.placed = { id: row.id, caret: c, text: t, open: next >= 0 };
  this.type(row, t, c, next >= 0);
}
export function accept(this: ModelEditor, row: Row, item: Suggestion) {
  const { caret } = this.state,
    before = row.text.slice(0, caret),
    after = row.text.slice(caret);
  if (item.act) return item.act();
  if (item.wrap) {
    const [s, e] = item.span!,
      i = item.wrap.indexOf("@"),
      at1 = item.wrap.indexOf("|"),
      clean = (x: string) => x.replace("|", "");
    const head =
        row.text.slice(0, s) +
        clean(item.wrap.slice(0, i)) +
        row.text.slice(s, e),
      tail = clean(item.wrap.slice(i + 1)) + row.text.slice(caret);
    return this.place(row, head, tail, at1 >= 0);
  }
  this.place(row, before.slice(0, before.length - item.cut) + item.put, after);
}
/* Nest fields under a line: one record per item if it has a list, or a plain group if it's empty. */
export function nest(this: ModelEditor, row: Row, text: string) {
  const e = text.trim() ? this.language.parse(text, row.env).ast : null,
    q = put(
      this.state.query,
      row.path,
      e ? { $each: { items: e, return: {} } } : {},
    );
  this.setState((s) => {
    const drafts = { ...s.drafts };
    delete drafts["v" + row.id];
    return { drafts, blanks: { ...s.blanks, [row.id]: false } };
  });
  this.insert(e ? [...row.path, "$each", "return"] : row.path, null, q);
}
export function suggest(
  this: ModelEditor,
  row: Row,
  text: string,
  caret: number,
) {
  const before = text.slice(0, caret),
    slash = /\/([A-Za-z ]*)$/.exec(before);
  const from = this.language.contextAt(
    before,
    row.env,
    row.s.scope,
    row.s.index,
  );
  if (from.quoted && !(from.name === "Is" && from.i === 1)) return null;
  if (slash && !from.quoted)
    return this.transforms(
      row,
      text,
      caret - slash[0].length,
      caret,
      slash[1].trim().toLowerCase(),
    );
  if (from.name === "Is" && from.i === 1) {
    const q = from.arg.trim().replace(/"/g, "").toLowerCase();
    if (OPS[q] && /"\s*$/.test(from.arg)) return null;
    const items = Object.entries(OPS)
      .filter(
        ([k, [s, l]]) => !q || k.startsWith(q) || s === q || l.includes(q),
      )
      .map(([k, [, l]]) => ({
        text: '"' + k + '"',
        hint: l,
        put: '"' + k + '"',
        cut: from.arg.trimStart().length,
        paint: ["var(--sl-color-bg)", "var(--sl-color-white)"],
      }));
    return items.length ? { items, sure: !!q } : null;
  }
  if (from.name === "Sort" && from.i === 2) {
    if (/"\w+"\s*$/.test(from.arg)) return null;
    return {
      sure: !!from.arg.trim(),
      items: [
        ["asc", "low to high"],
        ["desc", "high to low"],
      ].map(([k, hint]) => ({
        text: '"' + k + '"',
        hint,
        put: '"' + k + '"',
        cut: from.arg.trimStart().length,
        paint: ["var(--sl-color-bg)", "var(--sl-color-white)"],
      })),
    };
  }
  const q = (/[$A-Za-z_][\w$.]*$/.exec(before) || [""])[0],
    lead = before.slice(0, before.length - q.length);
  if (lead.trim() && !/[<,[]\s*$/.test(lead)) return null;
  const { env, scope, index } = from,
    listy =
      from.i === 0 &&
      ["Filter", "Sort", "Each", "Count", "Sum"].includes(from.name);
  const inTable = from.name === "Lookup" && from.i === 1;
  const mk = (kind: "input" | "item", f: string, x: unknown) => ({
    kind,
    f,
    put: this.language.print(x, env),
    text: this.language.print(x, env),
    hint: short(this.language.run(x, scope, index), 24),
    list: Array.isArray(this.language.run(x, scope, index).value),
    table: isObj(this.language.run(x, scope, index).value),
    cut: q.length,
    paint: PAINT[kind],
    disabled:
      listy && !Array.isArray(this.language.run(x, scope, index).value)
        ? "This expression needs a list. Choose a field whose value is an array."
        : inTable && !isObj(this.language.run(x, scope, index).value)
          ? "Lookup needs a record or table. Choose an object-valued field."
          : undefined,
  });
  const fields = [
    ...(env.depth && this.props.TYPES[env.model ?? ""]
      ? Object.keys(this.props.TYPES[env.model ?? ""]).map((f) =>
          mk("item", f, get(f)),
        )
      : []),
    ...(env.depth && !this.props.TYPES[env.model ?? ""]
      ? [mk("item", "item", get("$$CURRENT"))]
      : []),
    ...(!this.props.TYPES.Input ? [mk("input", "input", get("$$INPUT"))] : []),
    ...Object.keys(this.props.TYPES.Input ?? {}).map((f) =>
      mk("input", f, get(env.depth ? "$$INPUT." + f : f)),
    ),
  ];
  if (fields.some((x) => x.text === q)) return null;
  const ql = q.toLowerCase(),
    empty = !text.trim(),
    same = (x: ReturnType<typeof mk>) =>
      empty && row.key && x.f.toLowerCase() === row.key.toLowerCase();
  const rank = (x: ReturnType<typeof mk>) =>
    same(x)
      ? 0
      : (listy && !x.list) || (inTable && !x.table)
        ? 6
        : !ql
          ? 2
          : x.f.toLowerCase().startsWith(ql.split(".").pop()!) ||
              x.text.toLowerCase().startsWith(ql)
            ? 1
            : x.f.toLowerCase().includes(ql)
              ? 3
              : 9;
  const hits = fields
    .map((x) => ({ ...x, r: rank(x) }))
    .filter((x) => x.r < 9)
    .sort((a, b) => a.r - b.r);
  const forms: (Suggestion & { make: string })[] = ql
    ? Object.keys(MAKE)
        .filter((k) => k.toLowerCase().startsWith(ql) && k !== q)
        .map((k) => ({
          text: k,
          hint: MAKE[k][1],
          put: "",
          make: MAKE[k][0],
          cut: q.length,
          paint: ["var(--sl-color-bg)", "var(--sl-color-text-accent)"],
        }))
    : [];
  forms.forEach((f) => {
    f.act = () => {
      const b = before.slice(0, before.length - q.length),
        i = f.make.indexOf("|");
      this.place(
        row,
        b + f.make.slice(0, i),
        f.make.slice(i + 1) + text.slice(caret),
      );
    };
  });
  const extra =
    empty && !row.into
      ? [
          {
            text: "{ }",
            hint: "group nested fields here",
            put: "",
            cut: 0,
            paint: ["var(--sl-color-bg)", "var(--sl-color-text-accent)"],
            act: () => this.nest(row, ""),
          },
        ]
      : [];
  const items = [...hits.slice(0, 8), ...forms, ...extra];
  return items.length ? { items, sure: !!q || hits[0]?.r === 0 } : null;
}
