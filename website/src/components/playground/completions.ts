import type { suggest } from "../../lib/playground/typespec";

type Suggestions = Awaited<ReturnType<typeof suggest>>;

export function attachCompletions(
  code: HTMLTextAreaElement,
  popup: HTMLElement,
) {
  const list = popup.querySelector<HTMLElement>("[role=listbox]")!;
  const info = popup.querySelector<HTMLElement>("pre")!;
  let pending = 0;
  let timer: number | undefined;
  let active: Suggestions | undefined;
  let index = 0;
  const close = () => {
    pending++;
    window.clearTimeout(timer);
    popup.hidden = true;
    active = undefined;
    code.removeAttribute("aria-activedescendant");
  };
  const select = (next: number) => {
    if (!active) return;
    list.children[index]?.setAttribute("aria-selected", "false");
    index = (next + active.choices.length) % active.choices.length;
    const item = list.children[index] as HTMLElement;
    item.setAttribute("aria-selected", "true");
    code.setAttribute("aria-activedescendant", item.id);
    info.textContent = active.choices[index].detail
      .replaceAll(/^```(?:typespec|json)?\n?/gm, "")
      .trim();
    item.scrollIntoView({ block: "nearest" });
  };
  const accept = () => {
    if (!active) return;
    code.setRangeText(
      active.choices[index].insert,
      active.start,
      active.end,
      "end",
    );
    close();
    code.dispatchEvent(new Event("input"));
  };
  async function request() {
    close();
    const id = pending;
    const offset = code.selectionStart;
    const source = code.value;
    try {
      const { suggest } = await import("../../lib/playground/typespec");
      if (id !== pending) return;
      const result = await suggest(source, offset);
      if (
        id !== pending ||
        code.selectionStart !== offset ||
        !result.choices.length
      )
        return;
      if (
        result.choices.length === 1 &&
        result.choices[0].insert === source.slice(result.start, offset)
      )
        return;
      active = result;
      list.replaceChildren(
        ...result.choices.map(({ label }, i) => {
          const option = document.createElement("div");
          option.id = "cq-choice-" + i;
          option.setAttribute("role", "option");
          option.textContent = label;
          option.onmousedown = (e) => {
            e.preventDefault();
            index = i;
            accept();
          };
          return option;
        }),
      );
      const style = getComputedStyle(code);
      const height = parseFloat(style.lineHeight);
      const y =
        parseFloat(style.paddingTop) +
        height * (source.slice(0, offset).split("\n").length - 1) -
        code.scrollTop;
      popup.hidden = false;
      popup.style.top =
        (y > code.clientHeight / 2
          ? Math.max(0, y - popup.offsetHeight)
          : y + height) + "px";
      select(0);
    } catch (error) {
      if (id === pending) console.warn("TypeSpec completion failed", error);
    }
  }
  function input(event: Event) {
    close();
    if (
      event instanceof InputEvent &&
      !event.isComposing &&
      event.data &&
      /[\w$.@]$/.test(event.data)
    )
      timer = window.setTimeout(() => void request(), 120);
  }
  function keydown(event: KeyboardEvent) {
    if (event.isComposing) return;
    if (event.ctrlKey && event.code === "Space") {
      event.preventDefault();
      void request();
      return;
    }
    if (
      ["ArrowLeft", "ArrowRight", "Home", "End", "Escape"].includes(event.key)
    ) {
      close();
      return;
    }
    if (!active) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      select(index + (event.key === "ArrowDown" ? 1 : -1));
    } else if (event.key === "Tab" || event.key === "Enter") {
      event.preventDefault();
      accept();
    }
  }
  const controller = new AbortController();
  const options = { signal: controller.signal };
  code.addEventListener("keydown", keydown, options);
  code.addEventListener("input", input, options);
  for (const event of ["blur", "mousedown", "scroll"])
    code.addEventListener(event, close, options);
  return {
    close,
    dispose() {
      close();
      controller.abort();
    },
  };
}
