import { expressionMirror } from "./expression-mirror.ts";
import { h as el } from "preact";
import type { Field } from "./types.ts";
export function expressionCell(l: Field) {
  return [
    l.showValue
      ? [
          el(
            "div",
            {
              style: "display:flex;position:relative",
            },
            l.canV
              ? [
                  el(
                    "button",
                    {
                      type: "button",
                      tabindex: "-1",
                      onClick: l.vFold,
                      "aria-expanded": l.vIsOpen,
                      "aria-label": l.vFoldLabel,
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
                        style: "transform:rotate(" + l.vTurn + "deg)",
                      },
                      el("path", { d: "M2 4l4 4 4-4" }),
                    ),
                  ),
                ]
              : null,
            el("span", { style: "flex:none" }, "@value("),
            el(
              "div",
              {
                class: l.arguments.length
                  ? "expression has-hints"
                  : "expression",
              },
              expressionMirror(l),
              el("textarea", {
                class: "cell",
                rows: "1",
                "data-id": l.vid,
                "aria-label": l.label,
                "aria-autocomplete": "list",
                "aria-activedescendant": l.active,
                value: l.text,
                onInput: l.onText,
                onKeyDown: l.vd,
                onFocus: l.vf,
                onSelectionChange: l.caretMoved,
                onBlur: l.blur,
                placeholder: l.hint,
                spellcheck: "false",
                autocapitalize: "off",
                style:
                  "margin:0;border:0;padding:0 2px;border-radius:4px;background:transparent;resize:none;overflow:hidden;white-space:pre;letter-spacing:0;font:14.5px/24px var(--sl-font-mono, var(--sl-font-system-mono));font-variant-ligatures:none;position:absolute;top:0;left:0;box-sizing:border-box;width:calc(100% + 3ch);height:100%;color:transparent;caret-color:var(--sl-color-white)",
              }),
              l.hasMenu
                ? [
                    el(
                      "div",
                      {
                        role: "listbox",
                        "aria-label": "Suggestions",
                        style:
                          "position:absolute;z-index:5;left:0;width:min(440px,calc(100vw - 80px));max-height:330px;overflow-y:auto;top:calc(100% + 3px);padding:4px;border:1px solid var(--sl-color-text-accent);border-radius:8px;background:var(--sl-color-bg);box-shadow:var(--sl-shadow-md)",
                      },
                      l.menu.map((m) => [
                        el(
                          "button",
                          {
                            type: "button",
                            role: "option",
                            tabindex: "-1",
                            id: m.id,
                            "aria-selected": m.on,
                            "aria-disabled": !!m.disabled,
                            disabled: !!m.disabled,
                            onMouseDown: m.disabled ? undefined : m.take,
                            style: m.disabled
                              ? "display:flex;align-items:flex-start;gap:10px;width:100%;min-height:42px;padding:6px 8px;border:0;border-radius:5px;background:var(--sl-color-bg-nav);color:var(--sl-color-gray-2);text-align:left;cursor:not-allowed;opacity:.72"
                              : "display:flex;align-items:center;gap:12px;width:100%;min-height:34px;padding:0 8px;border:0;border-radius:5px;background:" +
                                m.bg +
                                ";color:var(--sl-color-white);text-align:left;cursor:pointer",
                          },
                          el(
                            "span",
                            {
                              style:
                                "padding:1px 5px;border-radius:4px;background:" +
                                (m.disabled
                                  ? "var(--sl-color-gray-5)"
                                  : m.chip) +
                                ";color:" +
                                (m.disabled ? "var(--sl-color-gray-2)" : m.fg) +
                                ";font:14px/20px var(--sl-font-mono, var(--sl-font-system-mono));font-variant-ligatures:none",
                            },
                            m.text,
                          ),
                          el(
                            "span",
                            {
                              style: m.disabled
                                ? "margin-left:auto;max-width:250px;font-size:12px;line-height:1.35;color:var(--sl-color-gray-2);white-space:normal"
                                : "margin-left:auto;font-size:14px;color:var(--sl-color-gray-2)",
                            },
                            m.disabled || m.hint,
                          ),
                        ),
                      ]),
                    ),
                  ]
                : null,
            ),
            l.noText ? [el("span", { style: "flex:none" }, ")")] : null,
            l.canPick
              ? [
                  el(
                    "button",
                    {
                      type: "button",
                      tabindex: "-1",
                      onMouseDown: l.choose,
                      style:
                        "align-self:flex-end;min-height:26px;margin-left:3.5ch;padding:0 9px;border:1px solid var(--sl-color-gray-4);border-radius:6px;background:var(--sl-color-bg);color:var(--sl-color-text-accent);font:600 13.5px var(--sl-font, var(--sl-font-system));cursor:pointer",
                    },
                    "Add expression",
                  ),
                ]
              : null,
          ),
        ]
      : null,
  ];
}
