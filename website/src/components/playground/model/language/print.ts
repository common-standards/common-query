import { inference } from "./infer.ts";
import type { Environment, Models } from "./types.ts";
import { isObj, word, isRecord, at } from "./tree.ts";
import { OPS, FORMS, NAME_OF, SCOPED_ARG } from "./templates.ts";
import { layout } from "./layout.ts";
const ident = (k: string) =>
  /^[A-Za-z_]\w*$/.test(k) &&
  !/^(model|scalar|is|extends|enum|union|alias|namespace|using|import|op|interface|true|false|null|void|never|unknown|if|else|return|const|dec|fn|init)$/.test(
    k,
  )
    ? k
    : "`" + k.replace(/[`\\]/g, "\\$&") + "`";
const quote = (s: string) => JSON.stringify(s).replaceAll("${", "\\${");
export const data = (v: unknown): string =>
  Array.isArray(v)
    ? "#[" + v.map(data).join(", ") + "]"
    : isObj(v)
      ? "#{" +
        Object.entries(v)
          .map(([k, x]) => ident(k) + ": " + data(x))
          .join(", ") +
        "}"
      : typeof v === "string"
        ? quote(v)
        : JSON.stringify(v);
export function printer(TYPES: Models, ROOT: Environment) {
  const { typeOf, inside, mayMiss, pathType } = inference(TYPES, ROOT);
  const print = (e: unknown, env: Environment): string => {
    const P = (x: unknown, v = env) => print(x, v),
      raw = () => "Serialized<" + data(e) + ">";
    if (Array.isArray(e)) return "[" + e.map((x) => P(x)).join(", ") + "]";
    if (!isObj(e)) return data(e);
    const w = word(e),
      a = w ? e[w] : undefined;
    if (!w || Object.keys(e).length !== 1) return raw();
    if (w === "$get") {
      if (typeof a !== "string") return raw();
      if (a === "$$INDEX") return a;
      if (a === "$$INPUT") return "$$INPUT<" + ROOT.model + ">";
      if (a === "$$CURRENT" && env.model) return "$$CURRENT<" + env.model + ">";
      const up = a.startsWith("$$INPUT."),
        p = up ? a.slice(8) : a,
        model = up ? "Input" : env.model,
        type = pathType(model, p);
      if (type && !p.includes(".") && model && TYPES[model])
        return up && !env.depth
          ? "$$INPUT<Input." + ident(p) + ">"
          : model + "." + ident(p);
      return "Get<" + quote(a) + (type ? ", " + type : "") + ">";
    }
    if (w === "$literal") return "Literal<" + data(a) + ">";
    const name = NAME_OF[w];
    if (!name) return raw();
    const [, keys, min] = FORMS[name];
    if (!keys) return name + "<" + P(a) + ">";
    if (
      !isObj(a) ||
      word(a) ||
      Object.keys(a).some((k) => !keys.includes(k)) ||
      keys.slice(0, min).some((k) => !(k in a))
    )
      return raw();
    if (w === "$sort") {
      if (!a.by) return "Sort<" + P(a.items) + ">";
      if (
        !Array.isArray(a.by) ||
        !a.by.length ||
        a.by.some((b) => !isObj(b) || !("value" in b))
      )
        return raw();
      const v = inside(a.items, env),
        one = a.by.length === 1 && !a.by[0].as,
        by = a.by.map((b) =>
          [
            P(b.value, v),
            ...(b.order ? [quote(b.order)] : []),
            ...(b.as ? [(b.order ? "" : "As = ") + quote(b.as)] : []),
          ].join(", "),
        );
      return (
        "Sort<" +
        P(a.items) +
        ", " +
        (one ? by[0] : "[" + by.map((b) => "By<" + b + ">").join(", ") + "]") +
        ">"
      );
    }
    if (w === "$is") {
      if (typeof a.operator !== "string" || !OPS[a.operator]) return raw();
      return (
        "Is<" +
        P(a.left) +
        ", " +
        quote(a.operator) +
        ", " +
        P(a.right) +
        (a.as ? ", " + quote(String(a.as)) : "") +
        ">"
      );
    }
    if (w === "$transform")
      return (
        "Transform<" +
        quote(String(a.name)) +
        ", " +
        P(a.value) +
        (a.params ? ", " + data(a.params) : "") +
        ">"
      );
    const v = SCOPED_ARG[name] ? inside(a.items, env) : env;
    return (
      name +
      "<" +
      keys
        .filter((k) => k in a)
        .map((k) => (k === "items" ? P(a[k]) : P(a[k], v)))
        .join(", ") +
      ">"
    );
  };
  /* Lay text out the way the TypeSpec formatter does. Works on unfinished text too. */
  const lineOf = (e: unknown, env: Environment) => {
    if (isRecord(e)) return { text: "", into: [] };
    if (
      isObj(e) &&
      word(e) === "$each" &&
      isObj(e.$each) &&
      isRecord(e.$each.return)
    )
      return {
        text: print(e.$each.items, env),
        into: ["$each", "return"],
      };
    return { text: print(e, env), into: null };
  };
  const program = (q: unknown, name: string, declaration: string) => {
    const out = [
      'import "@common-query/core";',
      "",
      "using CommonQuery;",
      "using CommonQuery.Expr;",
      "",
    ];
    for (const [m, f] of Object.entries(TYPES))
      out.push(
        "model " + m + " {",
        ...Object.entries(f).map(([k, t]) => "  " + ident(k) + ": " + t + ";"),
        "}",
        "",
      );
    const val = (t: string, pad: string) => {
      const s = layout(t, 72 - pad.length);
      return s.includes("\n")
        ? pad +
            "@value(\n" +
            s
              .split("\n")
              .map((l) => pad + "  " + l)
              .join("\n") +
            "\n" +
            pad +
            ")"
        : pad + "@value(" + s + ")";
    };
    const body = (rec: unknown, env: Environment, pad: string) =>
      Object.entries(isObj(rec) ? rec : {}).forEach(([k, e], i) => {
        if (i) out.push("");
        const l = lineOf(e, env),
          key =
            ident(k.startsWith("$$") ? k.slice(1) : k) +
            (mayMiss(e, env) ? "?" : "");
        if (l.text) out.push(val(l.text, pad));
        if (!l.into) return out.push(pad + key + ": " + typeOf(e, env) + ";");
        out.push(pad + key + ": {");
        body(
          at(e, l.into),
          l.into.length ? inside(at(e, ["$each", "items"]), env) : env,
          pad + "  ",
        );
        out.push(pad + "}" + (l.into.length ? "[]" : "") + ";");
      });
    const l = lineOf(q, ROOT),
      t = typeOf(q, ROOT);
    out.push(declaration);
    if (l.text) out.push(val(l.text, ""));
    if (l.into) {
      out.push("model " + name + (l.into.length ? " is {" : " {"));
      body(
        at(q, l.into),
        l.into.length ? inside(at(q, ["$each", "items"]), ROOT) : ROOT,
        "  ",
      );
      out.push(l.into.length ? "}[];" : "}");
    } else
      out.push(
        t.endsWith("[]")
          ? "model " + name + " is " + t + ";"
          : TYPES[t]
            ? "model " + name + " is " + t + ";"
            : "scalar " +
              name +
              (t === "unknown" ? ";" : " extends " + t + ";"),
      );
    return out.join("\n") + "\n";
  };
  return { print, lineOf, program };
}
