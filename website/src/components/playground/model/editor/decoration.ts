import { PAINT, FORMS } from "../language/templates.ts";
import type { ModelEditor } from "./component.ts";
import { isObj } from "../language/tree.ts";
import { short } from "../language/evaluate.ts";
export function paint(this: ModelEditor, text: string) {
  const out = [],
    re =
      /"(?:[^"\\]|\\.)*"?|\$\$(?:INPUT|CURRENT)<[^>]*>|\$\$INDEX|[A-Za-z_]\w*(?:\.(?:\w+|`[^`]*`))*|[^"$A-Za-z_]+|./g;
  let m;
  while ((m = re.exec(text))) {
    const t = m[0],
      amber = /^(\$\$INPUT<|Input\.)/.test(t),
      blue =
        /^\$\$(CURRENT|INDEX)/.test(t) ||
        (/^\w+\./.test(t) && this.props.TYPES[t.split(".")[0]] && !amber);
    const p = amber
      ? PAINT.input
      : blue
        ? PAINT.item
        : [
            "transparent",
            /^[A-Za-z]/.test(t)
              ? "var(--sl-color-text-accent)"
              : t[0] === '"'
                ? "var(--sl-color-white)"
                : "var(--sl-color-gray-2)",
          ];
    out.push({
      t,
      bg: p[0],
      fg: p[1],
      w: !amber && !blue && FORMS[t] ? 700 : 400,
    });
  }
  return out;
}

export const table = (
  list: unknown[],
  keep?: boolean[] | null,
  chosen?: number,
) => {
  const objs = list.length > 0 && list.every(isObj),
    names = objs
      ? [...new Set(list.flatMap((r) => Object.keys(r)))]
      : ["value"],
    v = (r: unknown, k: string) => (objs && isObj(r) ? r[k] : r);
  const al = Object.fromEntries(
    names.map((k) => [
      k,
      list.every((r) => v(r, k) == null || typeof v(r, k) === "number")
        ? "right"
        : "left",
    ]),
  );
  return {
    hasTable: list.length > 0,
    heads: names.map((k) => ({ name: k, al: al[k] })),
    body: list.slice(0, 50).map((r, i) => {
      const off = keep && !keep[i];
      return {
        bg: off
          ? "var(--sl-color-bg-nav)"
          : i === chosen
            ? "var(--sl-color-accent-low)"
            : "var(--sl-color-bg)",
        fg: off ? "var(--sl-color-gray-2)" : "var(--sl-color-white)",
        line: off ? "line-through" : "none",
        cells: names.map((k) => ({
          al: al[k],
          text: short(
            { ok: true, missing: v(r, k) === undefined, value: v(r, k) },
            22,
          ),
        })),
      };
    }),
  };
};
