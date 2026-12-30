import { scanArguments } from "./arguments.ts";
import { inference } from "./infer.ts";
import { parser } from "./parse.ts";
import { evaluation } from "./evaluate.ts";
import type { ExpressionNode, Environment, Models } from "./types.ts";
import { FORMS, SCOPED_ARG } from "./templates.ts";
import { layout } from "./layout.ts";
import { main } from "./parse.ts";
export function cursor(INPUT: unknown, TYPES: Models, ROOT: Environment) {
  const { inside } = inference(TYPES, ROOT);
  const { parse } = parser(TYPES, ROOT);
  const { run } = evaluation(INPUT);
  const brief = (text: string, env: Environment) => {
    const flat = (n: ExpressionNode) => layout(text.slice(n.s, n.e), 9999);
    const go = (n: ExpressionNode): string => {
      const f = flat(n),
        m = main(n);
      if (f.length <= 32 || !FORMS[n.name]) return f;
      return (
        n.name +
        "<" +
        (m ? go(m) + (n.args.length > 1 ? ", …" : "") : "…") +
        ">"
      );
    };
    try {
      return go(parse(text, env));
    } catch {
      return layout(text, 9999).slice(0, 44) + "…";
    }
  };
  /* Which template and argument the cursor is in, and the data visible there. */
  const contextAt = (
    before: string,
    env0: Environment,
    scope0: unknown,
    index0?: number,
  ) => {
    const { stack: st, quoted } = scanArguments(before);
    let env = env0,
      scope = scope0,
      index = index0;
    for (const f of st)
      if (SCOPED_ARG[f.name] && f.cuts.length) {
        try {
          const e = parse(before.slice(f.at, f.cuts[0] - 1), env).ast,
            r = run(e, scope, index);
          env = inside(e, env);
          scope = Array.isArray(r.value) ? r.value[0] : undefined;
          index = 0;
        } catch {
          env = { model: null, depth: env.depth + 1 };
          scope = undefined;
        }
      }
    const top = st[st.length - 1],
      name = top?.name === "[" ? "[" : top?.name || "",
      i = top ? top.cuts.length : 0;
    return {
      name,
      i,
      arg: top
        ? before.slice(top.cuts.length ? top.cuts[top.cuts.length - 1] : top.at)
        : before,
      quoted,
      env,
      scope,
      index,
    };
  };
  return { brief, contextAt };
}
