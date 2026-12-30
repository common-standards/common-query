import { h } from "preact";
import type { Field } from "./types.ts";

/** Focus the native input at the source position clicked in the formatted mirror. */
function focusSource(event: MouseEvent & { currentTarget: HTMLPreElement }) {
  const mirror = event.currentTarget;
  const input = mirror.parentElement!.querySelector("textarea")!;
  const root = mirror.getRootNode() as ShadowRoot;
  const caret = document.caretPositionFromPoint?.(
    event.clientX,
    event.clientY,
    {
      shadowRoots: [root],
    },
  );
  const node = caret?.offsetNode;
  const span = node?.parentElement?.closest<HTMLElement>("[data-offset]");
  const offset =
    caret && span && mirror.contains(span)
      ? Number(span.dataset.offset) +
        (span.classList.contains("argument-hint") ? 0 : caret.offset)
      : input.value.length;
  event.preventDefault();
  input.setSelectionRange(offset, offset);
  input.focus();
}

/** Keep argument prefixes in the syntax mirror so the editor owns only source text. */
export function expressionMirror(field: Field) {
  let offset = 0;
  let nextHint = 0;
  const tokens = [];
  const addHints = () => {
    while (field.arguments[nextHint]?.offset === offset) {
      const { name } = field.arguments[nextHint++];
      tokens.push(
        h(
          "span",
          { class: "argument-hint", "data-offset": offset },
          name + " = ",
        ),
      );
    }
  };
  for (const span of field.spans) {
    const end = offset + span.t.length;
    let start = 0;
    while (offset < end) {
      addHints();
      const stop = Math.min(end, field.arguments[nextHint]?.offset ?? end);
      const text = span.t.slice(start, start + stop - offset);
      tokens.push(
        h(
          "span",
          {
            "data-offset": offset,
            style: {
              background: span.bg,
              color: span.fg,
              fontWeight: span.w,
              borderRadius: "4px",
            },
          },
          text,
        ),
      );
      start += stop - offset;
      offset = stop;
    }
  }
  addHints();
  tokens.push(h("span", { "data-offset": offset }, field.end));
  return h(
    "pre",
    {
      class: "expression-mirror",
      "aria-hidden": "true",
      onMouseDown: field.arguments.length ? focusSource : undefined,
      style: {
        margin: 0,
        border: 0,
        padding: "0 2px",
        background: "transparent",
        overflow: "hidden",
        whiteSpace: "pre",
        userSelect: "none",
        font: "14.5px/24px var(--sl-font-mono, var(--sl-font-system-mono))",
        fontVariantLigatures: "none",
        minWidth: field.vw + "ch",
        minHeight: "24px",
      },
    },
    tokens,
  );
}
