import type { Models, Context } from "./types.ts";
import { isObj } from "./tree.ts";
import { data } from "./print.ts";
// Infer local names for references and suggestions. Keep an open type for
// missing values and mixed samples, and never mutate the input document.
export function describe(input: unknown, doc: unknown): Context {
  if (!isObj(doc)) throw new Error("Expected a query document");
  const TYPES: Models = Object.create(null);
  function infer(value: unknown, key: string, depth = 0): string {
    if (depth > 8 || value == null) return "unknown";
    if (Array.isArray(value)) {
      const items = value.slice(0, 50);
      const records =
        items.length &&
        items.every((x) => x && typeof x === "object" && !Array.isArray(x));
      const sample = records
        ? Object.fromEntries(items.flatMap(Object.entries))
        : items[0];
      return infer(sample, key + "Item", depth + 1) + "[]";
    }
    if (typeof value !== "object")
      return typeof value === "number" ? "numeric" : typeof value;
    if (
      depth &&
      Object.keys(value).length &&
      Object.values(value).every((x) => typeof x === "string") &&
      !key.endsWith("Item")
    )
      return "Record<string>";
    const base =
      key.replace(/[^a-z0-9_]/gi, "").replace(/^./, (x) => x.toUpperCase()) ||
      "Row";
    let name = base;
    for (let i = 2; Object.hasOwn(TYPES, name); i++) name = base + i;
    TYPES[name] = {};
    TYPES[name] = Object.fromEntries(
      Object.entries(value).map(([k, v]) => [k, infer(v, k, depth + 1)]),
    );
    return name;
  }
  const ROOT = { model: infer(input, "Input"), depth: 0 };

  let args = "Versions.v0_1_0";
  if (doc.metadata || doc.requires) args += ", " + data(doc.metadata ?? null);
  if (doc.requires) args += ", " + data(doc.requires);
  const declaration = "@query(" + args + ")\n@input(" + ROOT.model + ")";
  return { INPUT: input, START: doc.query, TYPES, ROOT, declaration };
}
