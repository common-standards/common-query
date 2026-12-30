import type { Row, ClosingRow } from "./types.ts";
import type { Environment } from "../language/types.ts";
import { at, under } from "../language/tree.ts";
import { layout } from "../language/layout.ts";
import { fail } from "../language/parse.ts";
import type { ModelEditor } from "./component.ts";
export function rows(this: ModelEditor, all = false) {
  const { query, shut } = this.state,
    out: (Row | ClosingRow)[] = [];
  const walk = (
    e: unknown,
    path: string[],
    key: string | null,
    parent: string[],
    indent: number,
    env: Environment,
  ) => {
    const s = this.language.scopeAt(query, path, this.state.pick),
      line = this.language.lineOf(e, env),
      id = JSON.stringify(path),
      into = line.into && [...path, ...line.into];
    const text =
      this.state.drafts["v" + id] ??
      (e === null && this.state.blanks[id] ? "" : layout(line.text));
    const row: Row = {
      close: false,
      long: false,
      nests: false,
      fo: false,
      fv: false,
      e,
      path,
      id,
      key,
      parent,
      indent,
      env,
      s,
      into,
      text,
      src: line.into?.length ? at(e, ["$each", "items"]) : line.into ? null : e,
    };
    row.long = text.includes("\n");
    row.nests = !!into && key !== null;
    row.fo = row.nests && !!shut["o" + id];
    row.fv = row.long && !!shut["v" + id];
    out.push(row);
    if (into && (all || !row.fo)) {
      const inner = line.into!.length
        ? this.language.inside(at(e, ["$each", "items"]), env)
        : env;
      Object.entries(at(query, into) as Record<string, unknown>).forEach(
        ([k, v]) => walk(v, [...into, k], k, into, indent + 1, inner),
      );
      out.push({ close: true, of: row, indent });
    }
  };
  walk(query, [], null, [], 0, this.props.ROOT);
  return out;
}
export function read(this: ModelEditor, row: Row, text: string) {
  if (!text.trim()) return row.into ? at(this.state.query, row.into) : null;
  const e = this.language.parse(text, row.env).ast;
  if (!row.into) return e;
  if (!/(\[\]|^unknown)$/.test(this.language.typeOf(e, row.env)))
    fail(
      "Nested fields need a list here, so there’s one record for each item.",
    );
  return { $each: { items: e, return: at(this.state.query, row.into) } };
}
export function fold(
  this: ModelEditor,
  row: Row,
  kind: string,
  close: boolean,
) {
  const inside =
    kind === "v"
      ? this.state.col === "v" && JSON.stringify(this.state.at) === row.id
      : under(this.state.at, row.path);
  this.setState((s) => {
    const shut = { ...s.shut };
    if (close) shut[kind + row.id] = true;
    else delete shut[kind + row.id];
    return { shut, open: false };
  });
  if (close && inside) this.go(row.path, kind === "v" ? "v" : "k");
}
export function foldAll(this: ModelEditor, kind: string, close: boolean) {
  const { at: here, col } = this.state,
    all = this.rows(true)
      .filter((r) => !r.close)
      .filter((r) => (kind === "v" ? r.long : r.nests)),
    top = kind === "o" && close && all.find((r) => under(here, r.path));
  this.setState((s) => ({
    shut: {
      ...Object.fromEntries(
        Object.entries(s.shut).filter(([k]) => k[0] !== kind),
      ),
      ...(close ? Object.fromEntries(all.map((r) => [kind + r.id, true])) : {}),
    },
    open: false,
    at: top ? top.path : here,
    col: close && (top || kind === "v") ? "k" : col,
  }));
}
export function foldKey(
  this: ModelEditor,
  row: Row,
  rows: Row[],
  col: string,
  close: boolean,
) {
  const { shut } = this.state,
    can = {
      v:
        row.long &&
        (close ? col === "v" || !shut["v" + row.id] : !!shut["v" + row.id]),
      o: row.nests && close !== row.fo,
    },
    kind = (col === "v" ? ["v", "o"] : ["o", "v"]).find(
      (k) => can[k as keyof typeof can],
    );
  if (kind) return this.fold(row, kind, close);
  const holder =
    close &&
    rows.find(
      (r) => r.nests && JSON.stringify(r.into) === JSON.stringify(row.parent),
    );
  if (holder) this.fold(holder, "o", true);
}
