import { evaluateAt } from "@common-query/runtime";
import { transforms } from "../../../../lib/playground/transforms.ts";
import type { Scope, Preview } from "./types.ts";
import { isObj, at } from "./tree.ts";
export const short = (r: Preview, max = 34) => {
  if (!r.ok) return "Error: " + r.error;
  if (r.missing) return "no value";
  const v = r.value;
  if (Array.isArray(v)) return v.length + (v.length === 1 ? " item" : " items");
  const t = typeof v === "string" ? v : JSON.stringify(v);
  return t.length > max ? t.slice(0, max - 1) + "…" : t;
};
const readPath = (p: string, depth: number) => {
  if (p === "$$INDEX") return { kind: "item", field: p, text: "position" };
  if (p === "$$INPUT" || (p === "$$CURRENT" && !depth))
    return { kind: "input", field: "", text: "input" };
  if (p === "$$CURRENT") return { kind: "item", field: "", text: "this item" };
  if (p.startsWith("$$INPUT."))
    return { kind: "input", field: p.slice(8), text: "input." + p.slice(8) };
  return depth
    ? { kind: "item", field: p, text: p }
    : { kind: "input", field: p, text: "input." + p };
};
export const refs = (e: unknown, depth: number, out = new Set<string>()) => {
  if (Array.isArray(e)) e.forEach((x) => refs(x, depth, out));
  else if (isObj(e)) {
    if (typeof e.$get === "string") {
      const r = readPath(e.$get, depth);
      out.add(r.kind + ":" + r.field);
    } else
      for (const [k, x] of Object.entries(e))
        if (k !== "$literal") refs(x, depth, out);
  }
  return out;
};

export function evaluation(INPUT: unknown) {
  const run = (e: unknown, scope: unknown, index?: number): Preview => {
    try {
      const result = evaluateAt(e, INPUT, scope, index, transforms);
      return {
        ok: true,
        missing: !result.present,
        value: result.present ? result.value : undefined,
      };
    } catch (x) {
      return {
        ok: false,
        error: String(x instanceof Error ? x.message : x).replace(
          /^\$[^:]*: /,
          "",
        ),
      };
    }
  };
  const SCOPED: Record<string, string> = {
    $each: "return",
    $filter: "where",
    $sort: "by",
  };
  /* The data an expression sees: walk to it, stepping into a sample item at each list. */
  const scopeAt = (root: unknown, path: string[], pick = 0): Scope => {
    let e = root,
      scope = INPUT,
      index: number | undefined,
      depth = 0,
      items: unknown[] | null = null;
    path.forEach((k, i) => {
      if (SCOPED[k] && path[i + 1] === SCOPED[k]) {
        const r = run(at(e, [k, "items"]), scope, index);
        items = r.ok && Array.isArray(r.value) ? r.value : [];
        index = Math.min(pick, Math.max(0, items.length - 1));
        scope = items[index];
        depth++;
      }
      e = at(e, [k]);
    });
    return { scope, index, depth, items };
  };
  return { run, scopeAt };
}
