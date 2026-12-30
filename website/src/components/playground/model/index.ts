import { createRef, h, render } from "preact";
import { ModelEditor } from "./editor/component.ts";
import type { PlaygroundState } from "../../../lib/playground/store.ts";
import { describe } from "./language/index.ts";
import { pretty } from "../../../lib/pretty.ts";
import styles from "./workbench.css?inline";

/** Mount the editable output outline and its trace against a shared playground draft. */
export function mountWorkbench(
  host: HTMLElement,
  trace: HTMLElement,
  state: PlaygroundState,
  selectPanel: (view: string) => void,
) {
  const root = host.shadowRoot ?? host.attachShadow({ mode: "open" });
  const side = trace.shadowRoot ?? trace.attachShadow({ mode: "open" });
  function mount(container: ShadowRoot) {
    const style = document.createElement("style");
    style.textContent = styles;
    const content = document.createElement("div");
    container.replaceChildren(style, content);
    return content;
  }
  const canvas = mount(root),
    traceRoot = mount(side);
  let publishing = false;
  const instance = createRef<ModelEditor>();
  const unsubscribe = state.draft.subscribe(({ input, query, example }) => {
    // Store notifications are synchronous. Only our own writes should
    // retain the caret, undo history and unfinished expression cells.
    if (publishing) return;
    const doc = readDocument(query);
    render(null, canvas);

    canvas.replaceChildren();
    if (!doc) {
      canvas.textContent =
        "Open JSON and enter a CommonQuery 0.1.0 document with a query.";
      return;
    }
    let sample;
    try {
      sample = JSON.parse(input);
    } catch {
      canvas.textContent = "Correct the JSON in Input to preview fields.";
      return;
    }
    const title =
      typeof doc.metadata?.title === "string" ? doc.metadata.title : "Query";
    const options = {
      ...describe(sample, doc),
      ref: instance,
      traceRoot,
      selectPanel,
      title,
      initialName: example.id === "reorder-list" ? "ReorderList" : "Output",
      change(expression: unknown) {
        publishing = true;
        try {
          state.edit("query", pretty({ ...doc, query: expression }));
        } finally {
          publishing = false;
        }
      },
    };
    try {
      render(h(ModelEditor, options), canvas);
    } catch {
      render(null, canvas);
      canvas.textContent =
        "This expression cannot be displayed. Edit it in JSON.";
    }
  });
  return {
    program: () => instance.current?.program(),
    dispose() {
      unsubscribe();
      render(null, canvas);
    },
  };
}
function readDocument(text: string) {
  try {
    const doc = JSON.parse(text);
    if (doc?.commonQueryVersion === "0.1.0" && Object.hasOwn(doc, "query"))
      return doc;
  } catch {
    // JSON may be incomplete while the user types.
  }
}
