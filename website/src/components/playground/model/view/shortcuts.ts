import { h as el } from "preact";
export function shortcuts() {
  return el(
    "div",
    {
      "aria-label": "Keyboard shortcuts",
      style:
        "display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:7px 18px;padding-top:8px;font-size:14px;color:var(--sl-color-gray-2)",
    },
    el(
      "span",
      { style: "display:flex;gap:6px;align-items:center" },
      el(
        "kbd",
        {
          style:
            "display:inline-block;min-width:64px;text-align:center;padding:1px 6px;border:1px solid var(--sl-color-gray-4);border-radius:4px;background:var(--sl-color-bg);font:600 12.5px/18px var(--sl-font, var(--sl-font-system));color:var(--sl-color-white)",
        },
        "/",
      ),
      "add expression",
    ),
    el(
      "span",
      { style: "display:flex;gap:6px;align-items:center" },
      el(
        "kbd",
        {
          style:
            "display:inline-block;min-width:64px;text-align:center;padding:1px 6px;border:1px solid var(--sl-color-gray-4);border-radius:4px;background:var(--sl-color-bg);font:600 12.5px/18px var(--sl-font, var(--sl-font-system));color:var(--sl-color-white)",
        },
        "Enter",
      ),
      "next",
    ),
    el(
      "span",
      { style: "display:flex;gap:6px;align-items:center" },
      el(
        "kbd",
        {
          style:
            "display:inline-block;min-width:64px;text-align:center;padding:1px 6px;border:1px solid var(--sl-color-gray-4);border-radius:4px;background:var(--sl-color-bg);font:600 12.5px/18px var(--sl-font, var(--sl-font-system));color:var(--sl-color-white)",
        },
        "Enter",
      ),
      "on an empty name, step out",
    ),
    el(
      "span",
      { style: "display:flex;gap:6px;align-items:center" },
      el(
        "kbd",
        {
          style:
            "display:inline-block;min-width:64px;text-align:center;padding:1px 6px;border:1px solid var(--sl-color-gray-4);border-radius:4px;background:var(--sl-color-bg);font:600 12.5px/18px var(--sl-font, var(--sl-font-system));color:var(--sl-color-white)",
        },
        "Tab",
      ),
      "next blank",
    ),
    el(
      "span",
      { style: "display:flex;gap:6px;align-items:center" },
      el(
        "kbd",
        {
          style:
            "display:inline-block;min-width:64px;text-align:center;padding:1px 6px;border:1px solid var(--sl-color-gray-4);border-radius:4px;background:var(--sl-color-bg);font:600 12.5px/18px var(--sl-font, var(--sl-font-system));color:var(--sl-color-white)",
        },
        "↑ ↓",
      ),
      "move",
    ),
    el(
      "span",
      { style: "display:flex;gap:6px;align-items:center" },
      el(
        "kbd",
        {
          style:
            "display:inline-block;min-width:64px;text-align:center;padding:1px 6px;border:1px solid var(--sl-color-gray-4);border-radius:4px;background:var(--sl-color-bg);font:600 12.5px/18px var(--sl-font, var(--sl-font-system));color:var(--sl-color-white)",
        },
        "Option (Alt) ↑ ↓",
      ),
      "reorder",
    ),
    el(
      "span",
      { style: "display:flex;gap:6px;align-items:center" },
      el(
        "kbd",
        {
          style:
            "display:inline-block;min-width:64px;text-align:center;padding:1px 6px;border:1px solid var(--sl-color-gray-4);border-radius:4px;background:var(--sl-color-bg);font:600 12.5px/18px var(--sl-font, var(--sl-font-system));color:var(--sl-color-white)",
        },
        "Backspace",
      ),
      "on an empty name, remove",
    ),
    el(
      "span",
      { style: "display:flex;gap:6px;align-items:center" },
      el(
        "kbd",
        {
          style:
            "display:inline-block;min-width:64px;text-align:center;padding:1px 6px;border:1px solid var(--sl-color-gray-4);border-radius:4px;background:var(--sl-color-bg);font:600 12.5px/18px var(--sl-font, var(--sl-font-system));color:var(--sl-color-white)",
        },
        "Ctrl Space",
      ),
      "suggest",
    ),
    el(
      "span",
      { style: "display:flex;gap:6px;align-items:center" },
      el(
        "kbd",
        {
          style:
            "display:inline-block;min-width:64px;text-align:center;padding:1px 6px;border:1px solid var(--sl-color-gray-4);border-radius:4px;background:var(--sl-color-bg);font:600 12.5px/18px var(--sl-font, var(--sl-font-system));color:var(--sl-color-white)",
        },
        "Option [",
      ),
      "collapse",
    ),
    el(
      "span",
      { style: "display:flex;gap:6px;align-items:center" },
      el(
        "kbd",
        {
          style:
            "display:inline-block;min-width:64px;text-align:center;padding:1px 6px;border:1px solid var(--sl-color-gray-4);border-radius:4px;background:var(--sl-color-bg);font:600 12.5px/18px var(--sl-font, var(--sl-font-system));color:var(--sl-color-white)",
        },
        "Option ]",
      ),
      "expand",
    ),
    el(
      "span",
      { style: "display:flex;gap:6px;align-items:center" },
      el(
        "kbd",
        {
          style:
            "display:inline-block;min-width:64px;text-align:center;padding:1px 6px;border:1px solid var(--sl-color-gray-4);border-radius:4px;background:var(--sl-color-bg);font:600 12.5px/18px var(--sl-font, var(--sl-font-system));color:var(--sl-color-white)",
        },
        "Option 1 to 4",
      ),
      "switch panel",
    ),
  );
}
