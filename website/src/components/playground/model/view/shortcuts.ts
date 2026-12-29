import { h as el } from "preact";
export function shortcuts() {
  return el(
    "div",
    {
      "aria-label": "Keyboard shortcuts",
      style:
        "display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:7px 18px;padding-top:8px;font-size:14px;color:#34474e",
    },
    el(
      "span",
      { style: "display:flex;gap:6px;align-items:center" },
      el(
        "kbd",
        {
          style:
            "display:inline-block;min-width:64px;text-align:center;padding:1px 6px;border:1px solid #9fb0b6;border-radius:4px;background:#fff;font:600 12.5px/18px 'Hanken Grotesk',Arial,sans-serif;color:#17262b",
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
            "display:inline-block;min-width:64px;text-align:center;padding:1px 6px;border:1px solid #9fb0b6;border-radius:4px;background:#fff;font:600 12.5px/18px 'Hanken Grotesk',Arial,sans-serif;color:#17262b",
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
            "display:inline-block;min-width:64px;text-align:center;padding:1px 6px;border:1px solid #9fb0b6;border-radius:4px;background:#fff;font:600 12.5px/18px 'Hanken Grotesk',Arial,sans-serif;color:#17262b",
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
            "display:inline-block;min-width:64px;text-align:center;padding:1px 6px;border:1px solid #9fb0b6;border-radius:4px;background:#fff;font:600 12.5px/18px 'Hanken Grotesk',Arial,sans-serif;color:#17262b",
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
            "display:inline-block;min-width:64px;text-align:center;padding:1px 6px;border:1px solid #9fb0b6;border-radius:4px;background:#fff;font:600 12.5px/18px 'Hanken Grotesk',Arial,sans-serif;color:#17262b",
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
            "display:inline-block;min-width:64px;text-align:center;padding:1px 6px;border:1px solid #9fb0b6;border-radius:4px;background:#fff;font:600 12.5px/18px 'Hanken Grotesk',Arial,sans-serif;color:#17262b",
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
            "display:inline-block;min-width:64px;text-align:center;padding:1px 6px;border:1px solid #9fb0b6;border-radius:4px;background:#fff;font:600 12.5px/18px 'Hanken Grotesk',Arial,sans-serif;color:#17262b",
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
            "display:inline-block;min-width:64px;text-align:center;padding:1px 6px;border:1px solid #9fb0b6;border-radius:4px;background:#fff;font:600 12.5px/18px 'Hanken Grotesk',Arial,sans-serif;color:#17262b",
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
            "display:inline-block;min-width:64px;text-align:center;padding:1px 6px;border:1px solid #9fb0b6;border-radius:4px;background:#fff;font:600 12.5px/18px 'Hanken Grotesk',Arial,sans-serif;color:#17262b",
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
            "display:inline-block;min-width:64px;text-align:center;padding:1px 6px;border:1px solid #9fb0b6;border-radius:4px;background:#fff;font:600 12.5px/18px 'Hanken Grotesk',Arial,sans-serif;color:#17262b",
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
            "display:inline-block;min-width:64px;text-align:center;padding:1px 6px;border:1px solid #9fb0b6;border-radius:4px;background:#fff;font:600 12.5px/18px 'Hanken Grotesk',Arial,sans-serif;color:#17262b",
        },
        "Option 1 to 4",
      ),
      "switch panel",
    ),
  );
}
