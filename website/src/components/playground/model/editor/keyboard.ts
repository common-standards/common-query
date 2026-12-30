import type { Row, Menu, KeyEvent } from "./types.ts";
import { nextHole } from "../language/layout.ts";
import type { ModelEditor } from "./component.ts";
export function keys(
  this: ModelEditor,
  ev: KeyEvent,
  row: Row,
  rows: Row[],
  col: string,
  menu: Menu | null,
) {
  this.grid = ev.currentTarget.getRootNode() as ShadowRoot;
  const el = ev.currentTarget,
    a = el.selectionStart,
    stop = () => ev.preventDefault(),
    mod = ev.metaKey || ev.ctrlKey;
  if (ev.isComposing) return;
  this.placed = null;
  if (mod && !ev.altKey && ev.key.toLowerCase() === "z") {
    stop();
    return this.undoNow();
  }
  if (ev.altKey && ev.code.startsWith("Digit") && "1234".includes(ev.code[5])) {
    stop();
    return this.props.selectPanel(
      ["trace", "output", "typespec", "source"][Number(ev.code[5]) - 1],
    );
  }
  if (ev.altKey && (ev.code === "BracketLeft" || ev.code === "BracketRight")) {
    stop();
    return this.foldKey(row, rows, col, ev.code === "BracketLeft");
  }
  if (
    ev.altKey &&
    (ev.key === "ArrowUp" || ev.key === "ArrowDown") &&
    row.key !== null
  ) {
    stop();
    return this.move(row, ev.key === "ArrowUp" ? -1 : 1);
  }
  if (mod && ev.altKey && ev.key === "Backspace" && row.key !== null) {
    stop();
    return this.remove(row, rows);
  }
  if (col === "v" && ev.ctrlKey && ev.code === "Space") {
    stop();
    return this.setState({ open: true, hi: null, caret: a });
  }
  if (menu) {
    const n = menu.items.length;
    if (ev.key === "ArrowDown") {
      stop();
      const next = Array.from(
        { length: n },
        (_, i) => (menu.hi + i + 1) % n,
      ).find((i) => !menu.items[i].disabled);
      return this.setState({ hi: next ?? -1 });
    }
    if (ev.key === "ArrowUp") {
      stop();
      const next = Array.from(
        { length: n },
        (_, i) => (menu.hi - i - 1 + n * 2) % n,
      ).find((i) => !menu.items[i].disabled);
      return this.setState({ hi: next ?? -1 });
    }
    if (
      (ev.key === "Enter" || (ev.key === "Tab" && !ev.shiftKey)) &&
      menu.hi >= 0 &&
      !menu.items[menu.hi].disabled
    ) {
      stop();
      return this.accept(row, menu.items[menu.hi]);
    }
    if (ev.key === "Escape") {
      stop();
      return this.setState({ open: false });
    }
  }
  const cells = [
      ...this.grid!.querySelectorAll<HTMLTextAreaElement>("textarea[data-id]"),
    ],
    near = (by: number) => {
      const t = cells[cells.indexOf(el) + by];
      if (t) {
        stop();
        this.go(JSON.parse(t.dataset.id!.slice(1)), t.dataset.id![0]);
      }
    };
  if (ev.key === "ArrowDown" && !ev.altKey && !el.value.slice(a).includes("\n"))
    return near(1);
  if (
    ev.key === "ArrowUp" &&
    !ev.altKey &&
    !el.value.slice(0, a).includes("\n")
  )
    return near(-1);
  if (col === "k") {
    if (ev.key === "Enter") {
      stop();
      if (row.key === "") return this.outdent(row, rows);
      if (row.into && !row.text) return this.insert(row.into!, null);
      return this.go(row.path, "v");
    }
    if (ev.key === "Backspace" && !el.value && row.key !== null) {
      stop();
      return this.remove(row, rows);
    }
    return;
  }
  const hole = nextHole(el.value, ev.key === "Tab" ? a : 0);
  if (
    hole >= 0 &&
    hole !== a &&
    (ev.key === "Enter" || (ev.key === "Tab" && !ev.shiftKey))
  ) {
    stop();
    this.want = { id: row.id, col: "v", caret: hole };
    this.placed = { id: row.id, caret: hole, text: el.value, open: true };
    return this.setState({ caret: hole, open: true, hi: null });
  }
  if (ev.key === "Enter" && !ev.shiftKey) {
    stop();
    if (hole >= 0) return this.setState({ open: true, hi: null, caret: a });
    if (row.into) return this.insert(row.into!, null);
    if (row.key !== null) return this.insert(row.parent, row.key);
  }
}
