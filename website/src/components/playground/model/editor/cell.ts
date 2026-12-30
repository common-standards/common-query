import type { Row, ClosingRow, Menu, TextEvent, KeyEvent } from "./types.ts";
import { isObj, at, under } from "../language/tree.ts";
import { short } from "../language/evaluate.ts";
import type { ModelEditor } from "./component.ts";
import { argumentHints } from "../language/arguments.ts";
export function fieldView(
  this: ModelEditor,
  r: Row | ClosingRow,
  active: Row,
  every: Row[],
  real: Row[],
) {
  const st = this.state;
  const pad = r.indent * 26;
  if (r.close)
    return {
      isClose: true as const,
      isField: false as const,
      indent: pad,
      end:
        (r.of.into!.length > r.of.path.length ? "}[]" : "}") +
        (r.of.key === null && r.of.into!.length === r.of.path.length
          ? ""
          : ";"),
      add: () => this.addLast(r.of),
      bg: "transparent",
    };
  const on = r === active,
    v = this.language.run(r.e, r.s.scope, r.s.index),
    kid = "k" + r.id,
    vid = "v" + r.id,
    root = r.key === null,
    each = !!r.into && r.into.length > r.path.length;
  const keyText = root
      ? st.name
      : (st.drafts[kid] ??
        (r.key?.startsWith("$$") ? r.key.slice(1) : (r.key ?? ""))),
    blank = !r.text.trim(),
    group = !!r.into && blank && !st.drafts[vid];
  let menu: Menu | null = null,
    err = "";
  if (on && st.col === "v" && st.open) {
    const s = this.suggest(r, r.text, st.caret);
    if (s) menu = { items: s.items, hi: st.hi ?? (s.sure ? 0 : -1) };
  }
  if (!blank) {
    try {
      this.read(r, r.text);
    } catch (x) {
      err = x instanceof Error ? x.message : String(x);
    }
    if (!err && !v.ok) err = v.error ?? "Evaluation failed";
  }
  if (menu || (root && r.into && !each)) err = "";
  if (st.drafts[kid] !== undefined)
    err = "There’s already a field called " + st.drafts[kid] + " here.";
  const inner = r.fo ? every.filter((x) => under(x.path, r.path)) : [],
    count = r.fo
      ? Object.keys(at(st.query, r.into!) as Record<string, unknown>).length
      : 0;
  if (
    !err &&
    inner.some((x) => {
      try {
        this.read(x, x.text);
        return !this.language.run(x.e, x.s.scope, x.s.index).ok;
      } catch {
        return true;
      }
    })
  )
    err = "A field inside needs attention.";
  const shown = r.fv ? this.language.brief(r.text, r.env) : r.text;
  const type = r.into
      ? "{"
      : blank
        ? "unknown"
        : this.language.typeOf(r.e, r.env),
    miss = !root && !blank && this.language.mayMiss(r.e, r.env);
  return {
    isClose: false as const,
    isField: true as const,
    isRoot: root,
    kid,
    vid,
    indent: pad,
    bg: on ? "var(--sl-color-accent-low)" : "transparent",
    keyText,
    kw: Math.max(keyText.length, keyText ? 1 : 9) + 0.6,
    lead: root
      ? r.into || type.endsWith("[]") || this.props.TYPES[type]
        ? "model"
        : "scalar"
      : "",
    hasLead: root,
    gap: root ? 8 : 0,
    tail: root
      ? r.into
        ? each
          ? " is {"
          : " {"
        : type.endsWith("[]") || this.props.TYPES[type]
          ? " is " + type + ";"
          : " extends " + type + ";"
      : (miss ? "?" : "") +
        ": " +
        (r.fo
          ? "{ " +
            count +
            (count === 1 ? " field }" : " fields }") +
            (each ? "[]" : "") +
            ";"
          : type + (r.into ? "" : ";")),
    canV: r.long,
    canO: r.nests,
    vTurn: r.fv ? -90 : 0,
    oTurn: r.fo ? -90 : 0,
    vIsOpen: !r.fv,
    oIsOpen: !r.fo,
    vFoldLabel:
      (r.fv ? "Expand" : "Collapse") +
      " where " +
      (r.key || "the output") +
      " comes from",
    oFoldLabel: (r.fo ? "Expand" : "Collapse") + " the fields in " + r.key,
    vFold: (ev: MouseEvent & { currentTarget: HTMLButtonElement }) => {
      this.grid = ev.currentTarget.getRootNode() as ShadowRoot;
      this.fold(r, "v", !r.fv);
    },
    oFold: (ev: MouseEvent & { currentTarget: HTMLButtonElement }) => {
      this.grid = ev.currentTarget.getRootNode() as ShadowRoot;
      this.fold(r, "o", !r.fo);
    },
    showValue: !group || (on && (!root || st.col === "v" || st.col === "k")),
    text: shown,
    arguments: r.fv ? [] : argumentHints(shown),
    spans: shown ? this.paint(shown) : [],
    end: r.text ? ")" : "\u200b",
    noText: !r.text,
    vw: r.text ? 0 : group ? 38 : 24,
    hint: group
      ? "a list, to repeat these for each item"
      : "where does it come from?",
    label: root
      ? "Source of the whole output"
      : "Where " + (r.key || "this field") + " comes from",
    keyLabel: root ? "Output model name" : "Output field name",
    value:
      blank && !r.into
        ? ""
        : !v.ok
          ? "Error"
          : isObj(v.value)
            ? ""
            : short(v, 20),
    valueColor: v.ok ? "var(--sl-color-white)" : "var(--sl-color-red-high)",
    err,
    hasErr: !!err,
    onKey: (ev: TextEvent) => {
      const t = ev.currentTarget.value.replace(/\n/g, "");
      if (root) return this.setState({ name: t.replace(/\W/g, "") });
      this.setKey(r, t);
    },
    onText: (ev: TextEvent) =>
      this.type(r, ev.currentTarget.value, ev.currentTarget.selectionStart),
    kd: (ev: KeyEvent) => this.keys(ev, r, real, "k", null),
    vd: (ev: KeyEvent) => this.keys(ev, r, real, "v", menu),
    kf: () => this.setState({ at: r.path, col: "k", open: false }),
    vf: (ev: TextEvent) => {
      if (r.fv) {
        this.want = { id: r.id, col: "v" };
        return this.setState({
          at: r.path,
          col: "v",
          caret: r.text.length,
          open: false,
          hi: null,
        });
      }
      const c = ev.currentTarget.selectionStart;
      this.setState((s) => ({
        at: r.path,
        col: "v",
        caret: c,
        open: (blank && !r.into) || (s.open && s.caret === c),
        hi: null,
      }));
    },
    caretMoved: (ev: TextEvent) => {
      if (
        (ev.currentTarget.getRootNode() as ShadowRoot).activeElement !==
        ev.currentTarget
      )
        return;
      const c = ev.currentTarget.selectionStart,
        p = this.placed;
      if (p && p.id === r.id && p.text === ev.currentTarget.value)
        return p.caret === c
          ? this.setState({
              at: r.path,
              col: "v",
              caret: c,
              open: p.open,
            })
          : undefined;
      this.setState((s) =>
        JSON.stringify(s.at) === r.id && s.caret === c
          ? null
          : { at: r.path, col: "v", caret: c, open: false },
      );
    },
    blur: () => {
      let bad = false;
      try {
        this.read(r, r.text);
      } catch {
        bad = true;
      }
      this.setState((s) => {
        const drafts = { ...s.drafts };
        if (!bad) delete drafts[vid];
        delete drafts[kid];
        return { drafts, open: false };
      });
    },
    canPick: on && !blank && !menu,
    choose: (ev: MouseEvent & { currentTarget: HTMLButtonElement }) => {
      ev.preventDefault();
      const t = r.text.trimEnd() + "/";
      this.placed = { id: r.id, caret: t.length, text: t, open: true };
      this.want = { id: r.id, col: "v", caret: t.length };
      this.type(r, t, t.length);
    },
    hasMenu: !!menu,
    active: menu && menu.hi >= 0 ? "opt" + menu.hi : undefined,
    menu: menu
      ? menu.items.map((m, i) => ({
          text: m.text,
          hint: m.hint,
          id: "opt" + i,
          on: i === menu.hi,
          bg:
            i === menu.hi ? "var(--sl-color-accent-low)" : "var(--sl-color-bg)",
          chip: m.paint[0],
          fg: m.paint[1],
          disabled: m.disabled,
          take: (ev: MouseEvent & { currentTarget: HTMLButtonElement }) => {
            ev.preventDefault();
            this.accept(r, m);
          },
        }))
      : [],
  };
}
