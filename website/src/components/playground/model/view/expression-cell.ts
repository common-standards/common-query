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
                        "position:absolute;left:-24px;top:0;width:24px;height:24px;padding:0;display:grid;place-items:center;border:0;border-radius:5px;background:transparent;color:#0f5a6c;cursor:pointer",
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
                  "margin:0;border:0;padding:0 2px;border-radius:4px;background:transparent;resize:none;overflow:hidden;white-space:pre;letter-spacing:0;font:14.5px/24px 'JetBrains Mono',ui-monospace,monospace;font-variant-ligatures:none;position:absolute;top:0;left:0;box-sizing:border-box;width:calc(100% + 3ch);height:100%;color:transparent;caret-color:#17262b",
              }),
              l.hasMenu
                ? [
                    el(
                      "div",
                      {
                        role: "listbox",
                        "aria-label": "Suggestions",
                        style:
                          "position:absolute;z-index:5;left:0;width:min(440px,calc(100vw - 80px));max-height:330px;overflow-y:auto;top:calc(100% + 3px);padding:4px;border:1px solid #126579;border-radius:8px;background:#fff;box-shadow:0 8px 22px rgba(13,57,70,.16)",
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
                              ? "display:flex;align-items:flex-start;gap:10px;width:100%;min-height:42px;padding:6px 8px;border:0;border-radius:5px;background:#f1f3f4;color:#667078;text-align:left;cursor:not-allowed;opacity:.72"
                              : "display:flex;align-items:center;gap:12px;width:100%;min-height:34px;padding:0 8px;border:0;border-radius:5px;background:" +
                                m.bg +
                                ";color:#17262b;text-align:left;cursor:pointer",
                          },
                          el(
                            "span",
                            {
                              style:
                                "padding:1px 5px;border-radius:4px;background:" +
                                (m.disabled ? "#e2e5e7" : m.chip) +
                                ";color:" +
                                (m.disabled ? "#667078" : m.fg) +
                                ";font:14px/20px 'JetBrains Mono',ui-monospace,monospace;font-variant-ligatures:none",
                            },
                            m.text,
                          ),
                          el(
                            "span",
                            {
                              style: m.disabled
                                ? "margin-left:auto;max-width:250px;font-size:12px;line-height:1.35;color:#58636b;white-space:normal"
                                : "margin-left:auto;font-size:14px;color:#34474e",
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
                        "align-self:flex-end;min-height:26px;margin-left:3.5ch;padding:0 9px;border:1px solid #9fb0b6;border-radius:6px;background:#fff;color:#0f5a6c;font:600 13.5px 'Hanken Grotesk',Arial,sans-serif;cursor:pointer",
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
