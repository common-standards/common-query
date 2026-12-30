import { mountWorkbench } from "./model/index.ts";
import { attachTypeSpec } from "./typespec-editor.ts";
import type { PlaygroundState } from "../../lib/playground/store.ts";
import { attachFormatting } from "./format.ts";

/** Coordinate the independent query and output views for the full playground. */
export function mountWorkspace(root: HTMLElement, state: PlaygroundState) {
  const cleanup: (() => void)[] = [];
  const find = <T extends HTMLElement = HTMLElement>(selector: string) =>
    root.querySelector<T>(selector)!;
  const editor = (name: string) =>
    find<HTMLTextAreaElement>(`textarea[name="${name}"]`);
  const source = editor("query").closest<HTMLElement>(".editor")!;
  const buttons = root.querySelectorAll<HTMLButtonElement>("[data-query-view]");
  const panel = find("[data-typespec]");
  const code = editor("typespec");
  const switchPanel = (key: string) => {
    for (const item of root.querySelectorAll<HTMLElement>("[data-panel]"))
      item.dataset.active = String(item.dataset.panel === key);
    for (const item of root.querySelectorAll<HTMLButtonElement>("[data-show]"))
      item.setAttribute("aria-pressed", String(item.dataset.show === key));
  };
  for (const item of root.querySelectorAll<HTMLButtonElement>("[data-show]"))
    item.onclick = () => switchPanel(item.dataset.show!);
  const show = (button: HTMLButtonElement) => {
    const view = button.dataset.queryView!;
    const group = button.closest<HTMLElement>("[data-panel]")!;
    switchPanel(group.dataset.panel!);
    if (group.dataset.panel === "output") {
      find("[data-trace]").hidden = view !== "trace";
      editor("output").closest<HTMLElement>(".editor")!.hidden =
        view === "trace";
      find('[data-copy="output"]').hidden = view === "trace";
    } else {
      find("[data-outline]").hidden = view !== "visual";
      find('[data-format="query"]').hidden = view === "visual";
      source.hidden = view !== "source";
      panel.hidden = view !== "typespec";
      if (panel.hidden) typespec.close();
    }
    for (const item of group.querySelectorAll("[data-query-view]"))
      item.setAttribute("aria-pressed", String(item === button));
  };
  const workbench = mountWorkbench(
    find("[data-outline]"),
    find("[data-trace]"),
    state,
    (view: string) => find('[data-query-view="' + view + '"]').click(),
  );
  const typespec = attachTypeSpec(panel, state, workbench.program);
  find("[data-reset]").onclick = typespec.reset;
  cleanup.push(typespec.dispose, workbench.dispose);
  // On reconnect, restore both independent view groups.
  show(find('[data-query-view="output"]'));
  show(find('[data-query-view="visual"]'));
  for (const button of buttons)
    button.onclick = () => {
      const view = button.dataset.queryView!;
      show(button);
      if (view === "typespec") typespec.open();
    };
  cleanup.push(
    attachFormatting(root, state, (field) =>
      field === "input"
        ? editor("input")
        : panel.hidden
          ? editor("query")
          : code,
    ),
  );
  return () => cleanup.forEach((dispose) => dispose());
}
