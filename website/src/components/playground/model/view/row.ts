import { h as el } from "preact";
import type { Line } from "./types.ts";
import { expressionCell } from "./expression-cell.ts";
export function row(l: Line) {
  return [
    l.isClose
      ? [
          el(
            "div",
            {
              style:
                "display:flex;align-items:center;gap:10px;min-height:32px;padding:0 12px;padding-left:calc(26px + " +
                l.indent +
                "px)",
            },
            el("span", {}, l.end),
            el(
              "button",
              {
                type: "button",
                tabindex: "-1",
                onClick: l.add,
                style:
                  "min-height:28px;padding:0 8px;border:0;border-radius:6px;background:transparent;color:var(--sl-color-text-accent);font:600 14px var(--sl-font, var(--sl-font-system));cursor:pointer",
              },
              "Add field",
            ),
          ),
        ]
      : null,
    l.isField
      ? [
          el(
            "div",
            {
              style:
                "display:flex;gap:12px;padding:6px 12px 6px 26px;background:" +
                l.bg,
            },
            el(
              "div",
              {
                style: "flex:1;min-width:0;padding-left:" + l.indent + "px",
              },
              expressionCell(l),
              el(
                "div",
                { style: "display:flex;position:relative" },
                l.canO
                  ? [
                      el(
                        "button",
                        {
                          type: "button",
                          tabindex: "-1",
                          onClick: l.oFold,
                          "aria-expanded": l.oIsOpen,
                          "aria-label": l.oFoldLabel,
                          style:
                            "position:absolute;left:-24px;top:0;width:24px;height:24px;padding:0;display:grid;place-items:center;border:0;border-radius:5px;background:transparent;color:var(--sl-color-text-accent);cursor:pointer",
                        },
                        el(
                          "svg",
                          {
                            "aria-hidden": "true",
                            width: "12",
                            height: "12",
                            viewBox: "0 0 12 12",
                            fill: "none",
                            stroke: "currentColor",
                            "stroke-width": "1.8",
                            style: "transform:rotate(" + l.oTurn + "deg)",
                          },
                          el("path", { d: "M2 4l4 4 4-4" }),
                        ),
                      ),
                    ]
                  : null,
                l.hasLead
                  ? [
                      el(
                        "span",
                        { style: "flex:none;margin-right:1ch" },
                        l.lead,
                      ),
                    ]
                  : null,
                el("textarea", {
                  class: "cell",
                  rows: "1",
                  "data-id": l.kid,
                  "aria-label": l.keyLabel,
                  value: l.keyText,
                  onInput: l.onKey,
                  onKeyDown: l.kd,
                  onFocus: l.kf,
                  onBlur: l.blur,
                  placeholder: "fieldName",
                  spellcheck: "false",
                  autocapitalize: "off",
                  style:
                    "margin:0;border:0;padding:0 2px;border-radius:4px;background:transparent;resize:none;overflow:hidden;white-space:pre;letter-spacing:0;font:14.5px/24px var(--sl-font-mono, var(--sl-font-system-mono));font-variant-ligatures:none;box-sizing:border-box;flex:none;width:" +
                    l.kw +
                    "ch;height:24px;padding:0;color:var(--sl-color-white);font-weight:700",
                }),
                el(
                  "span",
                  {
                    style: "flex:none;margin-left:-.6ch;white-space:pre",
                  },
                  l.tail,
                ),
              ),
              l.hasErr
                ? [
                    el(
                      "p",
                      {
                        style:
                          "margin:2px 0 0;font:14px/20px var(--sl-font, var(--sl-font-system));color:var(--sl-color-red-high)",
                      },
                      l.err,
                    ),
                  ]
                : null,
            ),
            el(
              "output",
              {
                style:
                  "flex:none;align-self:flex-end;max-width:140px;font:600 15px/24px var(--sl-font, var(--sl-font-system));text-align:right;font-variant-numeric:tabular-nums;overflow-wrap:anywhere;color:" +
                  l.valueColor,
              },
              l.value,
            ),
          ),
        ]
      : null,
  ];
}
