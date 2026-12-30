import { h as el } from "preact";
import type { View } from "./types.ts";
import { controls } from "./controls.ts";
import { row } from "./row.ts";
import { shortcuts } from "./shortcuts.ts";
export { traceView } from "./trace.ts";
export function modelView(view: View) {
  return [
    el(
      "header",
      {
        style:
          "display:flex;flex-wrap:wrap;align-items:center;gap:10px;padding:14px 24px;border-bottom:1px solid var(--sl-color-hairline)",
      },
      el(
        "h1",
        {
          style:
            "margin:0 auto 0 0;font-size:20px;font-weight:650;letter-spacing:-.01em",
        },
        view.title,
      ),
      el(
        "div",
        {
          style:
            "display:flex;align-items:center;gap:8px;margin-right:12px;font-size:13px;color:var(--sl-color-gray-2)",
        },
        el(
          "span",
          {
            style:
              "padding:3px 8px;border-radius:6px;background:var(--sl-color-accent-low);border:1px solid var(--sl-color-accent-high);color:var(--sl-color-accent-high)",
          },
          "from this item",
        ),
        el(
          "span",
          {
            style:
              "padding:3px 8px;border-radius:6px;background:var(--sl-color-orange-low);border:1px solid var(--sl-color-orange);color:var(--sl-color-orange-high)",
          },
          "from the whole input",
        ),
        el(
          "span",
          {
            style:
              "padding:3px 8px;border-radius:6px;background:var(--sl-color-bg);border:1px solid var(--sl-color-gray-4)",
          },
          "fixed value",
        ),
      ),
      el(
        "button",
        {
          type: "button",
          style:
            "min-height:34px;padding:0 12px;border:1px solid var(--sl-color-gray-4);border-radius:7px;background:var(--sl-color-bg);color:var(--sl-color-white);cursor:pointer",
          onClick: view.undo,
          disabled: view.cantUndo,
        },
        "Undo",
      ),
      el(
        "button",
        {
          type: "button",
          style:
            "min-height:34px;padding:0 12px;border:1px solid var(--sl-color-gray-4);border-radius:7px;background:var(--sl-color-bg);color:var(--sl-color-white);cursor:pointer",
          onClick: view.blank,
        },
        "New query",
      ),
    ),
    el(
      "section",
      {
        "aria-label": "Output outline",
        onFocus: view.keep,
        onClick: view.keep,
        style:
          "flex:999 1 700px;min-width:0;box-sizing:border-box;padding:20px 24px 28px;display:flex;flex-direction:column;gap:12px",
      },
      ...controls(view),
      el(
        "div",
        {
          class: "outline-rows",
          style:
            "margin:0 -12px;overflow:visible;font:14.5px/24px var(--sl-font-mono, var(--sl-font-system-mono));font-variant-ligatures:none;color:var(--sl-color-gray-2)",
        },
        el(
          "div",
          { style: "padding:4px 12px 0 26px;white-space:pre-wrap" },
          view.declaration,
        ),
        view.lines.map(row),
      ),
      shortcuts(),
    ),
  ];
}
