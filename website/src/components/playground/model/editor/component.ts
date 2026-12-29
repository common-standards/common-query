import type { Row, State, EditorOptions } from "./types.ts";
import { isObj, at, put, under } from "../language/tree.ts";
import { rows, read, fold, foldAll, foldKey } from "./outline.ts";
import { place, accept, nest, suggest } from "./suggestions.ts";
import { transforms } from "./transforms.ts";
import {
  insert,
  addLast,
  remove,
  outdent,
  move,
  setKey,
  undoNow,
  scaffold,
} from "./fields.ts";
import { keys } from "./keyboard.ts";
import { paint } from "./decoration.ts";
import { trace } from "./trace.ts";
import { renderVals } from "./presentation.ts";
import { Component } from "preact";
import { createPortal } from "preact/compat";
import { expressions } from "../language/index.ts";
import { modelView, traceView } from "../view/index.ts";
/** Coordinates editor commands and sends completed changes to the shared draft. */
export class ModelEditor extends Component<EditorOptions, State> {
  readonly language = expressions(this.props);
  grid?: ShadowRoot;
  want?: { id: string; col: string; caret?: number } | null;
  placed?: { id: string; caret: number; text: string; open: boolean } | null;
  rows = rows;
  read = read;
  fold = fold;
  foldAll = foldAll;
  foldKey = foldKey;
  place = place;
  accept = accept;
  nest = nest;
  suggest = suggest;
  transforms = transforms;
  insert = insert;
  addLast = addLast;
  remove = remove;
  outdent = outdent;
  move = move;
  setKey = setKey;
  undoNow = undoNow;
  scaffold = scaffold;
  keys = keys;
  paint = paint;
  trace = trace;
  renderVals = renderVals;
  commit(query: unknown, key = "") {
    this.setState((s) => ({
      query,
      past: key && key === s.lastKey ? s.past : [...s.past, s.query].slice(-60),
      lastKey: key,
    }));
  }
  state: State = {
    query: this.props.START,
    past: [],
    lastKey: "",
    pick: 0,
    name: this.props.initialName,
    at:
      isObj(this.props.START) &&
      !Object.keys(this.props.START).some(
        (k) => k.startsWith("$") && !k.startsWith("$$"),
      )
        ? [
            Object.keys(this.props.START).find((k) =>
              at(this.props.START, [k, "$each"]),
            ) ?? Object.keys(this.props.START)[0],
          ].filter(Boolean)
        : [],
    col: "v",
    caret: 10,
    open: false,
    hi: null,
    drafts: {},
    blanks: {},
    shut: {},
    sample: null,
    sampleError: "",
  };

  go(path: string[], col: string, caret?: number) {
    this.want = { id: JSON.stringify(path), col, caret };
    this.setState((s) => ({
      at: path,
      col,
      open: false,
      hi: null,
      ...(caret === undefined ? {} : { caret }),
      shut: Object.fromEntries(
        Object.entries(s.shut).filter(
          ([k]) => !(k[0] === "o" && under(path, JSON.parse(k.slice(1)))),
        ),
      ),
    }));
  }
  program() {
    return this.language.program(
      this.state.query,
      this.state.name || "Output",
      this.props.declaration,
    );
  }
  render() {
    const view = this.renderVals();
    return [
      modelView(view),
      this.props.traceRoot &&
        createPortal(traceView(view), this.props.traceRoot),
    ];
  }
  componentDidUpdate(_: EditorOptions, previous: State) {
    if (previous.query !== this.state.query)
      this.props.change(this.state.query);

    this.reveal();
    const w = this.want;
    if (!w || !this.grid) return;
    const el = [
      ...this.grid!.querySelectorAll<HTMLTextAreaElement>("textarea[data-id]"),
    ].find((x) => x.dataset.id === w.col + w.id);
    if (!el) return;
    this.want = null;
    if ((el.getRootNode() as ShadowRoot).activeElement !== el) el.focus();
    const c = w.caret ?? el.value.length;
    el.setSelectionRange(c, c);
  }

  /* Keep the open menu, and the choice highlighted in it, on screen. */
  reveal() {
    const list = this.grid?.querySelector<HTMLElement>("[role=listbox]");
    if (!list) return;
    const on = list.querySelector<HTMLElement>("[aria-selected=true]");
    if (on) {
      const top = on.offsetTop - 6,
        end = on.offsetTop + on.offsetHeight + 6;
      if (top < list.scrollTop) list.scrollTop = top;
      else if (end > list.scrollTop + list.clientHeight)
        list.scrollTop = end - list.clientHeight;
    }
    const r = list.getBoundingClientRect();
    if (r.bottom > window.innerHeight)
      list.scrollIntoView({ block: "nearest" });
  }
  type(row: Row, text: string, caret: number, open = true) {
    const id = "v" + row.id;
    let e,
      ok = true;
    try {
      e = this.read(row, text);
    } catch {
      ok = false;
    }
    if (ok) this.commit(put(this.state.query, row.path, e), id);
    this.setState((s) => ({
      drafts: { ...s.drafts, [id]: text },
      blanks: { ...s.blanks, [row.id]: !text.trim() },
      at: row.path,
      col: "v",
      caret,
      open,
      hi: null,
    }));
  }
}
