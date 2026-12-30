import { attachCompletions } from "./completions";
import type { PlaygroundState } from "../../lib/playground/store.ts";
import { highlight } from "../../lib/playground/highlight.ts";

/** Keep unfinished TypeSpec local until the compiler produces a query. */
export function attachTypeSpec(
  panel: HTMLElement,
  state: PlaygroundState,
  programForOutline: () => string | undefined,
) {
  const cleanup: (() => void)[] = [];
  const code = panel.querySelector("textarea")!;
  const status = panel.querySelector<HTMLElement>('[role="status"]')!;
  let revision = 0;
  let current: string | undefined;
  let timer: number | undefined;
  const cancel = () => {
    revision++;
    window.clearTimeout(timer);
    completions.close();
  };
  cleanup.push(cancel);
  const load = async () => {
    cancel();
    const id = revision;
    const { query, input } = state.draft.get();
    if (current === query) return;
    highlight(code, "");
    code.disabled = true;
    status.textContent = "Loading TypeSpec…";
    try {
      const { importQuery, compileQuery } =
        await import("../../lib/playground/typespec");
      if (id !== revision) return;
      let sample;
      try {
        sample = JSON.parse(input);
      } catch {
        /* Input errors are shown in Output. */
      }
      let program = importQuery(query, { input: sample });
      // Prefer the outline's typed projection when it compiles losslessly.
      try {
        const candidate = programForOutline();
        if (
          candidate &&
          sameDocument(
            JSON.parse(await compileQuery(candidate)),
            JSON.parse(query),
          )
        )
          program = candidate;
      } catch {
        /* The importer handles projections without a matching input type. */
      }
      if (id !== revision) return;
      highlight(code, program);
      current = query;
      code.disabled = false;
      status.textContent = "Ctrl+Space for suggestions";
    } catch (error) {
      if (id === revision)
        status.textContent = String(error) + " — Correct the query in JSON.";
    }
  };
  const update = async (id: number) => {
    try {
      const { compileQuery } = await import("../../lib/playground/typespec");
      if (id !== revision) return;
      const json = await compileQuery(code.value);
      if (id !== revision) return;
      current = json;
      state.edit("query", json);
      status.textContent = "Compiled · Ctrl+Space for suggestions";
    } catch (error) {
      if (id === revision)
        status.textContent =
          String(error) + " — Output and sharing use the last valid query.";
    }
  };
  code.oninput = () => {
    highlight(code, code.value);
    cancel();
    const id = revision;
    status.textContent = "Compiling…";
    timer = window.setTimeout(() => void update(id), 350);
  };
  const completions = attachCompletions(
    code,
    panel.querySelector<HTMLElement>("[data-completions]")!,
  );
  cleanup.push(completions.dispose);
  // Reset can restore the same JSON while the TypeSpec draft has errors.
  const reset = () => {
    cancel();
    current = undefined;
  };
  cleanup.push(
    state.draft.subscribe(({ query, example }, previous) => {
      if (previous && (current !== query || example !== previous.example)) {
        cancel();
        current = undefined;
        if (!panel.hidden) void load();
      }
    }),
  );

  return {
    reset,
    close: completions.close,
    open: () => {
      if (current !== state.draft.get().query) void load();
    },
    dispose: () => cleanup.forEach((fn) => fn()),
  };
}
function sameDocument(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (
    !a ||
    !b ||
    typeof a !== "object" ||
    typeof b !== "object" ||
    Array.isArray(a) !== Array.isArray(b)
  )
    return false;
  return (
    Object.keys(a).length === Object.keys(b).length &&
    Object.entries(a).every(
      ([k, v]) => Object.hasOwn(b, k) && sameDocument(v, Reflect.get(b, k)),
    )
  );
}
