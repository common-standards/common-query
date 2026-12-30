import type { Row } from "./types.ts";
import type { ExpressionNode } from "../language/types.ts";
import { get, at } from "../language/tree.ts";
import { table } from "./decoration.ts";
import { layout } from "../language/layout.ts";
import { main } from "../language/parse.ts";
import { short, refs } from "../language/evaluate.ts";
import type { ModelEditor } from "./component.ts";
export function trace(this: ModelEditor, row: Row) {
  const { caret, pick } = this.state,
    none = { steps: [], heads: [], body: [], hasTable: false, big: "" };
  if (row.into && row.src === null)
    return {
      ...none,
      note:
        row.key === null
          ? "A model. Each field inside says where its value comes from."
          : "A group of fields. It has no source of its own.",
    };
  if (!row.text.trim())
    return {
      ...none,
      note: 'Nothing yet. Type a field name to say where this value comes from, or a fixed value such as 10 or "Unknown".',
    };
  let text = row.text,
    top,
    note = "";
  const cutAt = /\/[A-Za-z ]*$/.exec(text.slice(0, caret));
  if (cutAt) {
    try {
      const t = text.slice(0, cutAt.index) + text.slice(caret);
      this.language.parse(t, row.env);
      text = t;
    } catch {
      /* keep the text as typed */
    }
  }
  try {
    top = this.language.parse(text, row.env);
  } catch {
    text = layout(this.language.print(row.src, row.env));
    note =
      "You’re partway through a change. This shows the last complete version.";
    try {
      top = this.language.parse(text, row.env);
    } catch {
      return { ...none, note };
    }
  }
  if (note && row.src === null)
    return {
      ...none,
      note: "Keep going. The trace appears once this value is complete.",
    };
  const list: ExpressionNode[] = [];
  for (let n: ExpressionNode | null = top; n; n = main(n)) list.unshift(n);
  const flat = (s: string) => layout(s, 9999);
  const steps = list.map((n) => {
    const m = main(n),
      r = this.language.run(n.ast, row.s.scope, row.s.index);
    return {
      n,
      r,
      name: m ? n.name : "",
      args: m
        ? flat(
            text
              .slice(m.e, n.e)
              .replace(/^\s*,?\s*/, "")
              .replace(/>\s*$/, ""),
          )
        : flat(text.slice(n.s, n.e)),
    };
  });
  let cur = steps.findIndex(({ n }) => caret >= n.s && caret <= n.e);
  if (cur < 0 || note) cur = steps.length - 1;
  const here = steps[cur],
    prev = steps[cur - 1],
    len = (s: (typeof steps)[number]) =>
      s?.r.ok && Array.isArray(s.r.value) ? s.r.value.length : null;
  const view = steps.map((s, i) => {
    const was = len(steps[i - 1]),
      now = len(s);
    return {
      name: s.name,
      hasName: !!s.name,
      spans: this.paint(s.args),
      out: short(s.r, 26),
      more:
        was !== null && now !== null && was > now
          ? was - now + " left out"
          : "",
      bg: i === cur ? "var(--sl-color-bg)" : "transparent",
      bd: i === cur ? "var(--sl-color-text-accent)" : "transparent",
      fg: s.r.ok ? "var(--sl-color-white)" : "var(--sl-color-red-high)",
      on: i === cur,
      pick: () => this.go(row.path, "v", s.n.e),
      canRemove: !note && !!s.name,
      remove: () => {
        const m = main(s.n)!;
        this.type(
          row,
          layout(
            text.slice(0, s.n.s) + text.slice(m.s, m.e) + text.slice(s.n.e),
          ),
          0,
          false,
        );
      },
    };
  });
  if (row.into)
    view.push({
      name: "{ }",
      hasName: true,
      spans: [
        {
          t: "one record for each item",
          bg: "transparent",
          fg: "var(--sl-color-gray-2)",
          w: 400,
        },
      ],
      out: short(this.language.run(row.e, row.s.scope, row.s.index)),
      more: "",
      bg: "transparent",
      bd: "transparent",
      fg: "var(--sl-color-white)",
      on: false,
      pick: () => this.insert(row.into!, null),
      canRemove: false,
      remove: () => {},
    });
  const base = { ...none, steps: view, note };
  if (!here.r.ok) return { ...base, note: here.r.error };
  if (Array.isArray(here.r.value)) {
    if (here.n.name === "Filter" && Array.isArray(prev?.r.value)) {
      const keep = prev.r.value.map(
        (r, i) =>
          this.language.run(at(here.n.ast, ["$filter", "where"]), r, i)
            .value === true,
      );
      return {
        ...base,
        ...table(prev.r.value, keep),
        steps: view,
        note:
          note ||
          (keep.every(Boolean)
            ? "Every item matches."
            : "Crossed-out items don’t match, so they never reach the output."),
      };
    }
    return {
      ...base,
      ...table(here.r.value),
      steps: view,
      note: note || (here.r.value.length ? "" : "No items reach this step."),
    };
  }
  if (row.s.depth && row.s.items?.length) {
    const used = [...refs(here.n.ast, row.s.depth)].map((x) => {
      const j = x.indexOf(":"),
        k = x.slice(0, j),
        f = x.slice(j + 1);
      return [
        (k === "input" ? "Input" : row.env.model || "item") +
          (f ? "." + f : ""),
        k === "input"
          ? get("$$INPUT" + (f ? "." + f : ""))
          : get(f || "$$CURRENT"),
      ];
    });
    const cell = (e: unknown, it: unknown, i: number) => {
        const r = this.language.run(e, it, i);
        return r.ok ? r.value : "Error";
      },
      name = row.key || "value";
    return {
      ...base,
      ...table(
        row.s.items.map((it, i) =>
          Object.fromEntries([
            ...used.map(([k, e]) => [k, cell(e, it, i)]),
            [name, cell(here.n.ast, it, i)],
          ]),
        ),
        null,
        Math.min(pick, row.s.items.length - 1),
      ),
      steps: view,
      note:
        note ||
        "One value for each item. The highlighted item is the one shown beside the model.",
    };
  }
  return { ...base, big: short(here.r, 80) };
}
