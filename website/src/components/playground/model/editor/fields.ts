import type { Row } from "./types.ts";
import {
  get,
  isObj,
  at,
  put,
  cut,
  rename,
  parses,
  keysOf,
} from "../language/tree.ts";
import type { ModelEditor } from "./component.ts";
export function insert(
  this: ModelEditor,
  parent: string[],
  afterKey: string | null,
  q = this.state.query,
) {
  const rec = at(q, parent) as Record<string, unknown>,
    path = [...parent, ""];
  if ("" in rec) return this.go(path, "k");
  const list = Object.entries(rec),
    i = afterKey === null ? 0 : list.findIndex(([k]) => k === afterKey) + 1;
  list.splice(i, 0, ["", null]);
  this.commit(put(q, parent, Object.fromEntries(list)));
  this.setState((s) => ({
    blanks: { ...s.blanks, [JSON.stringify(path)]: true },
  }));
  this.go(path, "k", 0);
}
export function addLast(this: ModelEditor, row: Row) {
  const keys = Object.keys(
    at(this.state.query, row.into!) as Record<string, unknown>,
  );
  this.insert(row.into!, keys.length ? keys[keys.length - 1] : null);
}
export function remove(this: ModelEditor, row: Row, rows: Row[]) {
  const i = rows.indexOf(row),
    prev = rows[i - 1];
  this.commit(cut(this.state.query, row.path));
  this.go(prev.path, "k");
}
export function outdent(this: ModelEditor, row: Row, rows: Row[]) {
  const holder = rows.find(
    (r) => r.into && JSON.stringify(r.into) === JSON.stringify(row.parent),
  );
  if (!holder || holder.key === null) return;
  this.insert(holder.parent, holder.key, cut(this.state.query, row.path));
}
export function move(this: ModelEditor, row: Row, by: number) {
  const rec = at(this.state.query, row.parent) as Record<string, unknown>,
    list = Object.entries(rec),
    i = list.findIndex(([k]) => k === row.key),
    j = i + by;
  if (j < 0 || j >= list.length) return;
  [list[i], list[j]] = [list[j], list[i]];
  this.commit(put(this.state.query, row.parent, Object.fromEntries(list)));
  this.go(row.path, this.state.col, this.state.caret);
}
export function setKey(this: ModelEditor, row: Row, text: string) {
  const key = text.startsWith("$") ? "$" + text : text,
    rec = at(this.state.query, row.parent) as Record<string, unknown>,
    path = [...row.parent, key];
  if (key !== row.key && Object.hasOwn(rec, key))
    return this.setState((s) => ({
      drafts: { ...s.drafts, ["k" + row.id]: text },
    }));
  this.commit(rename(this.state.query, row.path, text), "key");
  this.setState((s) => {
    const moved = <T>(o: Record<string, T>, n: number) =>
      Object.fromEntries(
        Object.entries(o).map(([k, v]) => {
          const p = JSON.parse(k.slice(n));
          return [
            row.path.every((x, i) => p[i] === x)
              ? k.slice(0, n) +
                JSON.stringify([...path, ...p.slice(path.length)])
              : k,
            v,
          ];
        }),
      );
    const drafts = { ...s.drafts };
    delete drafts["k" + row.id];
    return {
      drafts: moved(drafts, 1),
      blanks: moved(s.blanks, 0),
      shut: moved(s.shut, 1),
      at: path,
      col: "k",
    };
  });
}
export function undoNow(this: ModelEditor) {
  const s = this.state;
  if (!s.past.length) return;
  this.setState({
    query: s.past[s.past.length - 1],
    past: s.past.slice(0, -1),
    drafts: {},
    lastKey: "",
    open: false,
  });
}

/** Match sample output fields to input paths by name. */
export function scaffold(this: ModelEditor) {
  const p = parses(this.state.sample ?? "");
  if (!p || typeof p.v !== "object" || p.v === null)
    return this.setState({
      sampleError: 'Enter the output as valid JSON, such as {"sku": "A123"}.',
    });
  const norm = (k: string) => k.toLowerCase().replace(/[^a-z0-9]/g, ""),
    blanks: Record<string, boolean> = {};
  const find = (k: string, fields: string[]) =>
    fields.find((f) => norm(f.split(".").pop()!) === norm(k));
  const build = (
    v: unknown,
    path: string[],
    key: string,
    fields: string[] | null,
  ): unknown => {
    const depth = fields ? 1 : 0;
    if (Array.isArray(v) && isObj(v[0])) {
      const lists = keysOf([this.props.INPUT]).filter((f) => {
        const x = at(this.props.INPUT, f.split("."));
        return Array.isArray(x) && isObj(x[0]);
      });
      if (Array.isArray(this.props.INPUT) && isObj(this.props.INPUT[0]))
        lists.push("");
      const items = (f: string) =>
        f ? at(this.props.INPUT, f.split(".")) : this.props.INPUT;
      const score = (f: string) => {
        const have = keysOf(items(f) as unknown[]);
        return Object.keys(v[0]).filter((k) => find(k, have)).length;
      };
      const best = lists.sort((a, b) => score(b) - score(a))[0];
      if (best !== undefined) {
        const have = keysOf(items(best) as unknown[]);
        return {
          $each: {
            items: get(!best ? "$$INPUT" : depth ? "$$INPUT." + best : best),
            return: Object.fromEntries(
              Object.entries(v[0]).map(([k, x]) => {
                const name = k.startsWith("$") ? "$" + k : k;
                return [
                  name,
                  build(x, [...path, "$each", "return", name], k, have),
                ];
              }),
            ),
          },
        };
      }
    }
    if (isObj(v))
      return Object.fromEntries(
        Object.entries(v).map(([k, x]) => {
          const s = k.startsWith("$") ? "$" + k : k;
          return [s, build(x, [...path, s], k, fields)];
        }),
      );
    const mine = fields && find(key || "", fields),
      root = find(key || "", keysOf([this.props.INPUT]));
    if (mine) return get(mine);
    if (root) return get(depth ? "$$INPUT." + root : root);
    blanks[JSON.stringify(path)] = true;
    return null;
  };
  const q = build(p.v, [], "", null),
    first = Object.keys(blanks)[0];
  this.commit(q);
  this.setState({ blanks, drafts: {}, sample: null, sampleError: "" });
  this.go(first ? JSON.parse(first) : [], "v");
}
