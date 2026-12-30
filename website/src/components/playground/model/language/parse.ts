import { inference } from "./infer.ts";
import type { ExpressionNode, Environment, Models } from "./types.ts";
import { get, isObj } from "./tree.ts";
import { OPS, FORMS, SCOPED_ARG } from "./templates.ts";
export const nodes = (n: ExpressionNode, out: ExpressionNode[] = []) => {
  out.push(n);
  n.args.forEach((x) => nodes(x, out));
  return out;
};
/* The value a template mainly works on, so nested templates can be read as steps. */
export const main = (n: ExpressionNode) =>
  ["Filter", "Sort", "Each", "Round", "Lookup", "Subtract", "Divide"].includes(
    n.name,
  )
    ? n.args[0]
    : ["Count", "Sum", "And", "Or", "Not", "Exists", "Multiply"].includes(
          n.name,
        )
      ? n.args[0]?.name === "["
        ? null
        : n.args[0]
      : null;
export const fail = (m: string): never => {
  throw new Error(m);
};
const HOLE = (name: string, i: number) =>
  "Fill in " + (FORMS[name]?.[3]?.[i] || "a value") + " for " + name + ".";
export function parser(TYPES: Models, ROOT: Environment) {
  const { pathType, inside } = inference(TYPES, ROOT);
  const parse = (src: string, env: Environment): ExpressionNode => {
    const re =
        /\s+|"(?:[^"\\]|\\.)*"|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?|#\{|#\[|(?:\$\$)?[A-Za-z_]\w*(?:\.(?:[A-Za-z_]\w*|`[^`]*`))*|`[^`]*`|[<>,[\]{}:=]/y,
      T: { t: string; s: number; e: number }[] = [];
    for (let i = 0; i < src.length;) {
      re.lastIndex = i;
      const m = re.exec(src);
      if (!m)
        fail(
          src[i] === '"'
            ? "Close the quoted text."
            : src[i] === "/"
              ? "Choose an expression, or delete “/”."
              : "Unexpected “" + src[i] + "”.",
        );
      if (m && m[0].trim()) T.push({ t: m[0], s: i, e: re.lastIndex });
      i = re.lastIndex;
    }
    let n = 0;
    const peek = () => T[n]?.t,
      eat = (t: string) => peek() === t && !!++n,
      need = (t: string) =>
        eat(t) ||
        fail(
          "Add “" +
            t +
            "”" +
            (T[n] ? " before “" + T[n].t + "”." : " at the end."),
        );
    const str = (t: string) => {
      try {
        return JSON.parse(t.replaceAll("\\${", "${"));
      } catch {
        fail("Check the quoted text.");
      }
    };
    const val = (): unknown => {
      const t = peek();
      n++;
      if (t === "#[") {
        const l = [];
        if (!eat("]")) {
          do l.push(val());
          while (eat(","));
          need("]");
        }
        return l;
      }
      if (t === "#{") {
        const o: Record<string, unknown> = {};
        if (!eat("}")) {
          do {
            const k = peek();
            n++;
            need(":");
            Object.defineProperty(
              o,
              k[0] === "`" ? k.slice(1, -1).replace(/\\(.)/g, "$1") : k,
              {
                value: val(),
                enumerable: true,
                configurable: true,
                writable: true,
              },
            );
          } while (eat(","));
          need("}");
        }
        return o;
      }
      if (t?.[0] === '"') return str(t);
      if (/^-?\d/.test(t || "") || ["true", "false", "null"].includes(t))
        return JSON.parse(t);
      fail("Use a fixed value here.");
    };
    const skip = () => {
      let d = 0;
      while (n < T.length && !(d === 0 && (peek() === ">" || peek() === ","))) {
        if (peek() === "<") d++;
        if (peek() === ">") d--;
        n++;
      }
    };
    const ref = (t: string, v: Environment) => {
      const parts = t.match(/`[^`]*`|[^.`]+/g)!.map((k) => k.replace(/`/g, "")),
        [m, ...p] = parts;
      if (!p.length) {
        if (v.model && pathType(v.model, m)) return get(m);
        fail(
          FORMS[m]
            ? "Add “<” after " + m + "."
            : "There’s no field or expression called " + m + ".",
        );
      }
      if (m !== "Input" && m !== v.model)
        fail(
          TYPES[m]
            ? m +
                " fields can only be used while going through a list of " +
                m +
                "."
            : "There’s no model called " + m + ".",
        );
      if (!pathType(m, p.join(".")))
        fail(m + " has no field called " + p.join(".") + ".");
      return get(
        m === "Input" && v.depth ? "$$INPUT." + p.join(".") : p.join("."),
      );
    };
    const node = (v: Environment, owner = "", i = 0): ExpressionNode => {
      const k = T[n];
      if (!k || k.t === "," || k.t === ">" || k.t === "]")
        fail(owner ? HOLE(owner, i) : "Add a value.");
      const N: ExpressionNode = {
          s: k.s,
          e: k.e,
          name: "",
          args: [],
          ast: null,
        },
        done = (ast: unknown) => {
          N.ast = ast;
          N.e = T[n - 1].e;
          return N;
        };
      if (k.t === "[") {
        n++;
        N.name = "[";
        if (!eat("]")) {
          do N.args.push(node(v, owner || "the list", i));
          while (eat(","));
          need("]");
        }
        return done(N.args.map((x) => x.ast));
      }
      if (
        k.t[0] === '"' ||
        /^-?\d/.test(k.t) ||
        ["true", "false", "null"].includes(k.t)
      )
        return done(val());
      if (!/^[$A-Za-z_`]/.test(k.t)) fail("Unexpected “" + k.t + "”.");
      n++;
      const t = k.t;
      if (t === "$$INDEX") return done(get(t));
      if (!eat("<")) {
        if (t.startsWith("Op.")) return done(t.slice(3));
        if (/^As\.(decimal|date|datetime)$/.test(t)) return done(t.slice(3));
        return done(ref(t, v));
      }
      N.name = t;
      if (t === "$$INPUT" && peek()?.startsWith("Input.")) {
        const x = node(ROOT, t, 0).ast;
        need(">");
        return done(get("$$INPUT." + (isObj(x) ? x.$get : "")));
      }
      if (t === "$$INPUT" || t === "$$CURRENT") {
        if (!peek() || peek() === ">") fail("Supply a type for " + t + ".");
        skip();
        need(">");
        return done(get(t));
      }
      if (t === "Get") {
        const p = val();
        if (eat(",")) skip();
        need(">");
        if (typeof p !== "string") return fail("Supply a path in quotes.");
        return done(get(p));
      }
      if (t === "Path") {
        const x = node({ model: null, depth: v.depth }, t, 0);
        need(">");
        return done(x.ast);
      }
      if (t === "Literal" || t === "Serialized") {
        const x = val();
        need(">");
        return done(t === "Literal" ? { $literal: x } : x);
      }
      if (t === "By") {
        if (owner !== "Sort") fail("By only goes inside Sort.");
        const x = node(v, t, 0),
          b: Record<string, unknown> = { value: x.ast };
        N.args.push(x);
        for (let i = 1; eat(","); i++) {
          const named = T[n + 1]?.t === "=" ? peek() : "";
          if (named) n += 2;
          if (i > 2 || (named && named !== "As"))
            fail("By takes a value, an order, and an interpretation.");
          const typed = named || i === 2;
          b[typed ? "as" : "order"] = node(v, t, typed ? 2 : 1).ast;
          if (typed) break;
        }
        need(">");
        N.by = b;
        return done(b);
      }
      const form = FORMS[t];
      if (!form) fail("There’s no expression called " + t + ".");
      const [w] = form;
      if (form.length === 1) {
        N.args.push(node(v, t, 0));
        need(">");
        return done({ [w]: N.args[0].ast });
      }
      const [, keys, min] = form;
      const o: Record<string, unknown> = {};
      do {
        const j = N.args.length;
        if (j >= keys.length)
          fail(t + " takes at most " + keys.length + " values.");
        if (keys[j] === "params") {
          N.args.push({ name: "", ast: val(), args: [], s: 0, e: 0 });
        } else
          N.args.push(
            node(j && SCOPED_ARG[t] ? inside(N.args[0].ast, v) : v, t, j),
          );
        o[keys[j]] = N.args[j].ast;
      } while (eat(","));
      if (N.args.length < min) fail(HOLE(t, N.args.length));
      need(">");
      if (t === "Is" && !OPS[String(o.operator)])
        fail('Use a comparison such as "lt" or "eq".');
      if (t === "Sort") {
        if (N.args[1]) {
          o.by =
            N.args[1].name === "["
              ? N.args[1].args.map(
                  (x) => x.by || fail("Wrap each sort value in By<…>."),
                )
              : [{ value: o.by }];
          if (o.order) (o.by as Record<string, unknown>[])[0].order = o.order;
        }
        delete o.order;
      }
      return done({ [w]: o });
    };
    const top = node(env);
    if (n < T.length) fail("Unexpected “" + peek() + "”.");
    return top;
  };
  return { parse };
}
