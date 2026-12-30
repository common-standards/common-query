import { h as el } from "preact";
import type { View } from "./types.ts";
export function traceView(view: View) {
  return [
    el(
      "h2",
      { style: "margin:4px 0 0;font-size:17px;font-weight:650" },
      view.traceTitle,
    ),
    el(
      "div",
      { style: "display:flex;flex-direction:column;gap:2px" },
      view.steps.map((s) => [
        el(
          "div",
          {
            style:
              "display:flex;align-items:center;gap:4px;border:1px solid " +
              s.bd +
              ";border-radius:8px;background:" +
              s.bg,
          },
          el(
            "button",
            {
              type: "button",
              onClick: s.pick,
              "aria-pressed": s.on,
              style:
                "flex:1;min-width:0;display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 10px;min-height:38px;padding:7px 12px;border:0;background:transparent;color:var(--sl-color-white);text-align:left;cursor:pointer",
            },
            s.hasName
              ? [
                  el(
                    "strong",
                    {
                      style:
                        "color:var(--sl-color-text-accent);font:700 14px/22px var(--sl-font-mono, var(--sl-font-system-mono));font-variant-ligatures:none",
                    },
                    s.name,
                  ),
                ]
              : null,
            el(
              "span",
              {
                style:
                  "flex:1 1 180px;min-width:0;overflow-wrap:anywhere;font:13.5px/22px var(--sl-font-mono, var(--sl-font-system-mono));font-variant-ligatures:none",
              },
              s.spans.map((p) => [
                el(
                  "span",
                  {
                    style:
                      "background:" +
                      p.bg +
                      ";color:" +
                      p.fg +
                      ";border-radius:4px",
                  },
                  p.t,
                ),
              ]),
            ),
            el(
              "span",
              { style: "font-size:14px;color:var(--sl-color-gray-2)" },
              s.more,
            ),
            el("strong", { style: "font-weight:650;color:" + s.fg }, s.out),
          ),
          s.canRemove
            ? [
                el(
                  "button",
                  {
                    type: "button",
                    onClick: s.remove,
                    "aria-label": "Remove this step",
                    style:
                      "flex:none;width:34px;height:34px;border:0;border-radius:6px;background:transparent;color:var(--sl-color-gray-2);cursor:pointer",
                  },
                  el(
                    "svg",
                    {
                      "aria-hidden": "true",
                      width: "12",
                      height: "12",
                      viewBox: "0 0 12 12",
                      stroke: "currentColor",
                      "stroke-width": "1.8",
                    },
                    el("path", { d: "M2 2l8 8M10 2l-8 8" }),
                  ),
                ),
              ]
            : null,
        ),
      ]),
    ),
    view.hasTable
      ? [
          el(
            "div",
            {
              style:
                "overflow-x:auto;border:1px solid var(--sl-color-hairline);border-radius:8px;background:var(--sl-color-bg)",
            },
            el(
              "table",
              {
                class: "rows",
                style:
                  "width:100%;border-collapse:separate;border-spacing:0;font-size:13px",
              },
              el(
                "thead",
                {},
                el(
                  "tr",
                  {},
                  view.heads.map((h) => [
                    el(
                      "th",
                      {
                        scope: "col",
                        style:
                          "padding:9px 5px;text-align:" +
                          h.al +
                          ";font-weight:650;white-space:nowrap",
                      },
                      h.name,
                    ),
                  ]),
                ),
              ),
              el(
                "tbody",
                {},
                view.body.map((r) => [
                  el(
                    "tr",
                    {},
                    r.cells.map((d) => [
                      el(
                        "td",
                        {
                          style:
                            "padding:8px 5px;text-align:" +
                            d.al +
                            ";background:" +
                            r.bg +
                            ";color:" +
                            r.fg +
                            ";text-decoration:" +
                            r.line +
                            ";white-space:nowrap;font-variant-numeric:tabular-nums",
                        },
                        d.text,
                      ),
                    ]),
                  ),
                ]),
              ),
            ),
          ),
        ]
      : null,
    view.hasBig
      ? [
          el(
            "p",
            {
              style:
                "margin:0;font-size:26px;font-weight:600;overflow-wrap:anywhere",
            },
            view.big,
          ),
        ]
      : null,
    view.hasNote
      ? [
          el(
            "p",
            { style: "margin:0;color:var(--sl-color-gray-2);font-size:14px" },
            view.note,
          ),
        ]
      : null,
  ];
}
