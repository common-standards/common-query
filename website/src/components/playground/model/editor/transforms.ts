import type { Row, Suggestion } from "./types.ts";
import type { ExpressionNode } from "../language/types.ts";
import { put } from "../language/tree.ts";
import { MAKE } from "../language/templates.ts";
import { nodes, main } from "../language/parse.ts";
import type { ModelEditor } from "./component.ts";
/** Build the slash menu for the value before the caret. */
export function transforms(
  this: ModelEditor,
  row: Row,
  text: string,
  at0: number,
  caret: number,
  q: string,
) {
  const left = text.slice(0, at0),
    end = left.trimEnd().length,
    whole = left + text.slice(caret);
  let all: ExpressionNode[],
    span: number[] | null = null,
    value;
  try {
    const top = this.language.parse(whole, row.env);
    all = nodes(top).filter((n) => n.e !== undefined && n.e > n.s);
  } catch {
    all = [];
  }
  const ending = all.filter((n) => n.e === end).sort((a, b) => a.s - b.s)[0],
    around = all
      .filter((n) => n.s < end && n.e > end)
      .sort((a, b) => a.e - a.s - (b.e - b.s))[0],
    node = ending || around;
  const paint = ["var(--sl-color-bg)", "var(--sl-color-text-accent)"],
    out: Suggestion[] = [];
  if (node) {
    span = [node.s, node === ending ? end : node.e];
    const c = this.language.contextAt(
      whole.slice(0, node.s),
      row.env,
      row.s.scope,
      row.s.index,
    );
    value = this.language.run(node.ast, c.scope, c.index);
  } else if (end) {
    const m = /(?:[$\w.]+|"[^"]*")$/.exec(left.trimEnd());
    if (m) {
      span = [m.index, end];
      const c = this.language.contextAt(
        whole.slice(0, m.index),
        row.env,
        row.s.scope,
        row.s.index,
      );
      try {
        value = this.language.run(
          this.language.parse(m[0], c.env).ast,
          c.scope,
          c.index,
        );
      } catch {
        value = null;
      }
    }
  }
  const T = (text1: string, hint: string, wrap: string) =>
    out.push({ text: text1, hint, wrap, span, paint, cut: 0 });
  if (span) {
    const v = value?.ok ? value.value : undefined,
      full =
        node &&
        node.s === all[0].s &&
        node.e === all[0].e &&
        left.trimEnd().length === end &&
        !whole.slice(node.e).trim();

    if (Array.isArray(v)) {
      if (full && !row.into && !v.every((x) => typeof x === "boolean"))
        out.push({
          text: "{ }",
          hint: "build a record from each item",
          paint,
          cut: 0,
          act: () => this.nest(row, whole),
        });
      T("Filter", "keep the items that match", "Filter<@, Is<|, , >>");
      T("Sort", "low to high", "Sort<@, |>");
      T("Sort", "high to low", 'Sort<@, |, "desc">');
      T("Each", "take one value from each item", "Each<@, |>");
      T("Count", "how many items", "Count<@>");
      if (v.length && v.every((x) => x === null || typeof x === "number"))
        T("Sum", "add the items up", "Sum<@>");
      if (v.length && v.every((x) => typeof x === "boolean")) {
        T("And", "true if every item is", "And<@>");
        T("Or", "true if any item is", "Or<@>");
      }
    } else if (typeof v === "boolean") {
      T("And", "and another condition", "And<[@, Is<|, , >]>");
      T("Or", "or another condition", "Or<[@, Is<|, , >]>");
      T("Not", "the opposite", "Not<@>");
      T("If", "choose a value either way", "If<@, |, >");
    } else {
      if (typeof v === "number" || v === undefined) {
        T("Multiply", "by another number", "Multiply<[@, |]>");
        T("Sum", "add another number", "Sum<[@, |]>");
        T("Subtract", "take a number away", "Subtract<@, |>");
        T("Divide", "by another number", "Divide<@, |>");
        T("Round", "to a number of places", "Round<@, |>");
      }
      if (typeof v === "string" || v === undefined) {
        T("Lookup", "find it in a table", "Lookup<@, |>");
        T("Lookup", "find it in a table, with a fallback", "Lookup<@, |, >");
      }
      T("If", "use it only when a condition holds", "If<Is<|, , >, @>");
      T("Is", "compare it with something", "Is<@, |, >");
      T("Exists", "whether there is a value", "Exists<@>");
    }
    const m = node && main(node);
    if (m)
      out.push({
        text: "Remove " + node.name,
        hint: "keep what’s inside it",
        paint: ["var(--sl-color-bg)", "var(--sl-color-red-high)"],
        cut: 0,
        act: () => {
          const s = whole.slice(0, node.s) + whole.slice(m.s, m.e),
            rest = whole.slice(node.e);
          this.place(row, s, rest, false);
        },
      });
    if (node && node === around)
      out.forEach((x) => {
        if (x.wrap) {
          const w = x.wrap;
          x.act = () => {
            const [a, b] = w.split("@"),
              holeAfter = b.includes("|"),
              clean = (y: string) => y.replace("|", "");
            this.place(
              row,
              whole.slice(0, node.s) +
                (holeAfter ? clean(a) + whole.slice(node.s, node.e) : clean(a)),
              (holeAfter ? "" : whole.slice(node.s, node.e)) +
                clean(b) +
                whole.slice(node.e),
              w.includes("|"),
            );
          };
        }
      });
    if (!node || node === ending)
      out.forEach((x) => {
        if (
          x.wrap &&
          x.wrap.indexOf("|") >= 0 &&
          x.wrap.indexOf("|") < x.wrap.indexOf("@")
        ) {
          const [a, b] = x.wrap.split("@"),
            i = a.indexOf("|");
          x.act = () =>
            this.place(
              row,
              whole.slice(0, span![0]) + a.slice(0, i),
              a.slice(i + 1) +
                whole.slice(span![0], span![1]) +
                b +
                whole.slice(span![1]),
            );
        }
      });
  } else if (!text.slice(0, at0).trim() || /[<,[]\s*$/.test(left)) {
    for (const [k, [make, hint]] of Object.entries(MAKE))
      out.push({
        text: k,
        hint,
        paint,
        cut: 0,
        act: () => {
          const i = make.indexOf("|");
          this.place(
            row,
            left + make.slice(0, i),
            make.slice(i + 1) + text.slice(caret),
          );
        },
      });
  }
  if (row.into)
    out.push({
      text: "Remove nested fields",
      hint:
        row.into.length > row.path.length
          ? "keep the list as it is"
          : "use a single value",
      paint: ["var(--sl-color-bg)", "var(--sl-color-red-high)"],
      cut: 0,
      act: () => {
        this.commit(put(this.state.query, row.path, row.src));
        this.setState((s) => {
          const drafts = { ...s.drafts };
          delete drafts["v" + row.id];
          return {
            drafts,
            blanks: { ...s.blanks, [row.id]: row.src === null },
          };
        });
        this.go(row.path, "v");
      },
    });
  const items = out
    .filter((x) => !q || x.text.toLowerCase().includes(q) || x.hint.includes(q))
    .sort((a, b) =>
      q
        ? Number(b.text.toLowerCase().startsWith(q)) -
          Number(a.text.toLowerCase().startsWith(q))
        : 0,
    );
  return items.length ? { items, sure: true } : null;
}
