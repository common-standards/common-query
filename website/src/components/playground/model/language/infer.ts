import type { Environment, Models } from "./types.ts";
import { isObj, word } from "./tree.ts";
export function inference(TYPES: Models, ROOT: Environment) {
  const listOf = (t: string) => (t && t.endsWith("[]") ? t.slice(0, -2) : null);
  const pathType = (model: string | null, p: string) => {
    let t: string | null | undefined = model;
    for (const k of p.split(".")) {
      t =
        t && TYPES[t] && Object.hasOwn(TYPES[t], k)
          ? TYPES[t][k]
          : /^Record<(.*)>$/.exec(t || "")?.[1];
      if (!t) return null;
    }
    return t;
  };
  /* The TypeSpec type an expression produces, worked out from the input models. */
  const typeOf = (e: unknown, env: Environment): string => {
    if (Array.isArray(e)) {
      const t = e.length ? typeOf(e[0], env) : "unknown";
      return (e.every((x) => typeOf(x, env) === t) ? t : "unknown") + "[]";
    }
    if (!isObj(e))
      return e === null
        ? "unknown"
        : typeof e === "number"
          ? "numeric"
          : typeof e;
    const w = word(e) ?? "",
      raw = e[w],
      a = isObj(raw) ? raw : {},
      same = (x: string, y: string) => (x === y ? x : "unknown");
    switch (w) {
      case "$get":
        if (typeof raw !== "string") return "unknown";
        if (raw === "$$INDEX") return "numeric";
        if (raw === "$$INPUT") return ROOT.model ?? "unknown";
        if (raw === "$$CURRENT") return env.model || "unknown";
        return (
          (raw.startsWith("$$INPUT.")
            ? pathType("Input", raw.slice(8))
            : pathType(env.model, raw)) || "unknown"
        );
      case "$filter":
      case "$sort":
        return typeOf(a.items, env);
      case "$each":
        return "return" in a
          ? typeOf(a.return, inside(a.items, env)) + "[]"
          : typeOf(a.items, env);
      case "$is":
      case "$exists":
      case "$and":
      case "$or":
      case "$not":
        return "boolean";
      case "$sum":
      case "$multiply":
      case "$subtract":
      case "$divide":
      case "$round":
      case "$count":
        return "numeric";
      case "$lookup": {
        const t = /^Record<(.*)>$/.exec(typeOf(a.in, env))?.[1] || "unknown";
        return "else" in a ? same(t, typeOf(a.else, env)) : t;
      }
      case "$if":
        return "else" in a
          ? same(typeOf(a.then, env), typeOf(a.else, env))
          : typeOf(a.then, env);
    }
    return "unknown";
  };
  const inside = (items: unknown, env: Environment): Environment => ({
    model: listOf(typeOf(items, env)),
    depth: env.depth + 1,
  });
  const mayMiss = (e: unknown, env: Environment): boolean => {
    const w = word(e) ?? "",
      raw = isObj(e) ? e[w] : null,
      a = isObj(raw) ? raw : {};
    if (w === "$lookup") return !("else" in a) || mayMiss(a.else, env);
    if (w === "$if")
      return !("else" in a) || mayMiss(a.then, env) || mayMiss(a.else, env);
    if (w === "$get" && typeof raw === "string")
      return (
        (raw.includes(".") && !raw.startsWith("$$")) ||
        /^\$\$INPUT\..*\./.test(raw)
      );
    if (w === "$filter" || w === "$sort" || w === "$each")
      return mayMiss(a.items, env);
    if (["$subtract", "$divide", "$round"].includes(w))
      return mayMiss(a.value, env) || (w === "$divide" && mayMiss(a.by, env));
    if (w === "$multiply" && Array.isArray(raw))
      return raw.some((x) => mayMiss(x, env));
    return false;
  };
  return { typeOf, inside, mayMiss, pathType };
}
