export const get = (p: string) => ({ $get: p });
export const isObj = (v: unknown): v is Record<string, unknown> =>
  v !== null && typeof v === "object" && !Array.isArray(v);
export const word = (e: unknown) =>
  isObj(e)
    ? Object.keys(e).find((k) => k[0] === "$" && k[1] !== "$")
    : undefined;
export const isRecord = (e: unknown): e is Record<string, unknown> =>
  isObj(e) && !word(e);
export const at = (r: unknown, p: string[]): unknown =>
  p.reduce<unknown>((n, k) => (isObj(n) ? n[k] : undefined), r);
export const put = (r: unknown, p: string[], v: unknown): unknown => {
  if (!p.length) return v;
  if (!isObj(r)) throw new Error("Expected an output object");
  return { ...r, [p[0]]: put(r[p[0]], p.slice(1), v) };
};
export const cut = (r: unknown, p: string[]) => {
  const up = p.slice(0, -1),
    k = p[p.length - 1],
    parent = at(r, up);
  if (!isObj(parent)) throw new Error("Expected an output object");
  const c = { ...parent };
  delete c[k];
  return put(r, up, c);
};
export const rename = (r: unknown, p: string[], name: string) => {
  const up = p.slice(0, -1),
    old = p[p.length - 1],
    parent = at(r, up);
  if (!isObj(parent)) throw new Error("Expected an output object");
  const key = name.startsWith("$") ? "$" + name : name;
  if (key !== old && Object.hasOwn(parent, key)) return r;
  return put(
    r,
    up,
    Object.fromEntries(
      Object.entries(parent).map(([k, v]) => [k === old ? key : k, v]),
    ),
  );
};
export const parses = (t: string) => {
  try {
    return { v: JSON.parse(t) as unknown };
  } catch {
    return null;
  }
};
export const keysOf = (rows: unknown[]) => {
  const out: string[] = [];
  const visit = (o: unknown, pre: string) => {
    if (isObj(o))
      for (const k of Object.keys(o)) {
        const p = pre + k;
        if (!out.includes(p)) out.push(p);
        if (pre === "") visit(o[k], p + ".");
      }
  };
  rows.forEach((r) => visit(r, ""));
  return out;
};
export const under = (path: string[], top: string[]) =>
  path.length > top.length && top.every((k, i) => path[i] === k);
