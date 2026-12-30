import { pretty } from "../../lib/pretty.ts";
import type { PlaygroundState } from "../../lib/playground/store.ts";

export async function formatSource(source: string, typespec: boolean) {
  if (!typespec) return pretty(JSON.parse(source));
  // The formatter can silently repair missing delimiters. Keep unfinished drafts intact.
  const { parse } = await import("@typespec/compiler/ast");
  const error = parse(source).parseDiagnostics.find(
    (d) => d.severity === "error",
  );
  if (error) throw new SyntaxError(error.message);
  const { formatTypeSpec } = await import("@typespec/compiler");
  return formatTypeSpec(source);
}

/** Send formatting through the same pipeline as a manual edit. */
export function attachFormatting(
  root: HTMLElement,
  state: PlaygroundState,
  activeEditor: (field: string) => HTMLTextAreaElement,
) {
  const controller = new AbortController();
  for (const button of root.querySelectorAll<HTMLButtonElement>(
    "[data-format]",
  )) {
    button.addEventListener(
      "click",
      async () => {
        const editor = activeEditor(button.dataset.format!);
        if (editor.disabled) return;
        const before = editor.value;
        const active = () =>
          !controller.signal.aborted &&
          editor.value === before &&
          !editor.closest("[hidden]");
        button.disabled = true;
        try {
          const formatted = await formatSource(
            before,
            editor.name === "typespec",
          );
          if (!active()) return;
          if (formatted !== before) {
            editor.value = formatted;
            editor.dispatchEvent(new Event("input", { bubbles: true }));
          }
          editor.focus();
        } catch {
          if (active())
            state.notice.set("Fix the syntax in this panel before formatting.");
        } finally {
          button.disabled = false;
        }
      },
      { signal: controller.signal },
    );
  }
  return () => controller.abort();
}
