import { h as el } from "preact";
import type { View } from "./types.ts";
export function controls(view: View) {
  return [
    view.notSampling
      ? [
          el(
            "div",
            {
              style: "display:flex;flex-wrap:wrap;gap:8px;align-items:center",
            },
            el(
              "button",
              {
                type: "button",
                style:
                  "min-height:34px;padding:0 12px;border:1px solid var(--sl-color-gray-4);border-radius:7px;background:var(--sl-color-bg);color:var(--sl-color-white);cursor:pointer",
                onClick: view.startSample,
              },
              "Start from a sample output",
            ),
            view.hasv
              ? [
                  el(
                    "button",
                    {
                      type: "button",
                      style:
                        "min-height:34px;padding:0 10px;border:0;border-radius:7px;background:transparent;color:var(--sl-color-text-accent);font-weight:600;cursor:pointer",
                      onClick: view.allv,
                    },
                    view.labelv,
                  ),
                ]
              : null,
            view.haso
              ? [
                  el(
                    "button",
                    {
                      type: "button",
                      style:
                        "min-height:34px;padding:0 10px;border:0;border-radius:7px;background:transparent;color:var(--sl-color-text-accent);font-weight:600;cursor:pointer",
                      onClick: view.allo,
                    },
                    view.labelo,
                  ),
                ]
              : null,
            view.many
              ? [
                  el(
                    "span",
                    {
                      style:
                        "margin-left:auto;font-size:14px;color:var(--sl-color-gray-2)",
                    },
                    view.showing,
                  ),
                  el(
                    "button",
                    {
                      type: "button",
                      style:
                        "min-height:34px;padding:0 10px;border:0;border-radius:7px;background:transparent;color:var(--sl-color-text-accent);font-weight:600;cursor:pointer",
                      onClick: view.next,
                    },
                    "Next item",
                  ),
                ]
              : null,
          ),
        ]
      : null,
    view.sampling
      ? [
          el(
            "div",
            {
              style:
                "display:flex;flex-direction:column;gap:10px;padding:16px;border-radius:10px;background:var(--sl-color-bg-nav)",
            },
            el(
              "label",
              {
                style:
                  "display:flex;flex-direction:column;gap:8px;font-weight:600",
              },
              "What should the output look like?\n",
              el("textarea", {
                value: view.sampleText,
                onInput: view.editSample,
                onKeyDown: view.sampleKeys,
                spellcheck: "false",
                style:
                  "box-sizing:border-box;width:100%;height:190px;padding:12px;border:1px solid var(--sl-color-gray-4);border-radius:8px;background:var(--sl-color-bg);color:var(--sl-color-white);font:14px/1.55 var(--sl-font-mono, var(--sl-font-system-mono));font-variant-ligatures:none",
              }),
            ),
            view.hasSampleError
              ? [
                  el(
                    "p",
                    {
                      role: "status",
                      style: "margin:0;color:var(--sl-color-red-high)",
                    },
                    view.sampleError,
                  ),
                ]
              : null,
            el(
              "div",
              {
                style: "display:flex;flex-wrap:wrap;gap:8px;align-items:center",
              },
              el(
                "button",
                {
                  type: "button",
                  style:
                    "min-height:34px;padding:0 12px;border:1px solid var(--sl-color-gray-4);border-radius:7px;background:var(--sl-color-bg);color:var(--sl-color-white);cursor:pointer",
                  onClick: view.build,
                },
                "Build the outline",
              ),
              el(
                "button",
                {
                  type: "button",
                  style:
                    "min-height:34px;padding:0 10px;border:0;border-radius:7px;background:transparent;color:var(--sl-color-text-accent);font-weight:600;cursor:pointer",
                  onClick: view.cancel,
                },
                "Cancel",
              ),
              el(
                "span",
                { style: "font-size:14px;color:var(--sl-color-gray-2)" },
                "Fields that share a name with the input are filled in for you.",
              ),
            ),
          ),
        ]
      : null,
  ];
}
