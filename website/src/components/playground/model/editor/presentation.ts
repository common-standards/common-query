import type { TextEvent, KeyEvent } from "./types.ts";
import { isObj } from "../language/tree.ts";
import type { ModelEditor } from "./component.ts";
import { fieldView } from "./cell.ts";
export function renderVals(this: ModelEditor) {
  const st = this.state,
    every = this.rows(true).filter((r) => !r.close),
    rows = this.rows(),
    real = rows.filter((r) => !r.close),
    here = JSON.stringify(st.at),
    active = real.find((r) => r.id === here) || real[0];
  const keep = (ev: Event & { currentTarget: HTMLElement }) => {
      this.grid = ev.currentTarget.getRootNode() as ShadowRoot;
    },
    total = Math.max(
      0,
      ...every.map((r) => (r.s.depth ? (r.s.items || []).length : 0)),
    );
  const lines = rows.map((r) => fieldView.call(this, r, active, every, real));
  const t = this.trace(active);
  return {
    ...t,
    lines,
    keep,
    hasNote: !!t.note,
    hasBig: !!t.big,
    title: this.props.title,
    declaration: this.props.declaration,
    cantUndo: !st.past.length,
    traceTitle:
      active.key === null
        ? "The whole output"
        : active.key === ""
          ? "New field"
          : "Where " + active.key + " comes from",
    undo: () => this.undoNow(),
    blank: (ev: MouseEvent & { currentTarget: HTMLButtonElement }) => {
      this.grid = ev.currentTarget.getRootNode() as ShadowRoot;
      this.setState({
        drafts: {},
        blanks: {},
        shut: {},
        sample: null,
        name: "Output",
      });
      this.insert([], null, {});
    },
    ...["v", "o"].reduce(
      (o, k) => {
        const list = every.filter((x) => (k === "v" ? x.long : x.nests)),
          open = list.some((x) => !st.shut[k + x.id]);
        return {
          ...o,
          ["has" + k]: list.length > 0,
          ["label" + k]:
            (open ? "Collapse " : "Expand ") +
            (k === "v" ? "inputs" : "nested fields"),
          ["all" + k]: () => this.foldAll(k, open),
        };
      },
      {} as {
        hasv: boolean;
        haso: boolean;
        labelv: string;
        labelo: string;
        allv: () => void;
        allo: () => void;
      },
    ),
    many: total > 1,
    showing:
      "Showing item " + (Math.min(st.pick, total - 1) + 1) + " of " + total,
    next: () =>
      this.setState({ pick: (Math.min(st.pick, total - 1) + 1) % total }),
    sampling: st.sample !== null,
    notSampling: st.sample === null,
    sampleText: st.sample ?? "",
    sampleError: st.sampleError,
    hasSampleError: !!st.sampleError,
    startSample: (ev: MouseEvent & { currentTarget: HTMLButtonElement }) => {
      this.grid = ev.currentTarget.getRootNode() as ShadowRoot;
      this.setState({
        sample:
          this.props.initialName !== "ReorderList"
            ? JSON.stringify(
                Array.isArray(this.props.INPUT)
                  ? this.props.INPUT.slice(0, 1)
                  : isObj(this.props.INPUT)
                    ? Object.fromEntries(
                        Object.entries(this.props.INPUT)
                          .slice(0, 6)
                          .map(([k, v]) => [
                            k,
                            Array.isArray(v) ? v.slice(0, 1) : v,
                          ]),
                      )
                    : { value: null },
                null,
                2,
              )
            : '{\n  "warehouse": "",\n  "parts": [\n    { "sku": "", "name": "", "unitCost": 0, "lineTotal": 0 }\n  ],\n  "partCount": 0\n}',
        sampleError: "",
      });
    },
    editSample: (ev: TextEvent) =>
      this.setState({ sample: ev.currentTarget.value, sampleError: "" }),
    build: () => this.scaffold(),
    cancel: () => this.setState({ sample: null, sampleError: "" }),
    sampleKeys: (ev: KeyEvent) => {
      if (ev.key === "Enter" && (ev.metaKey || ev.ctrlKey)) {
        ev.preventDefault();
        this.scaffold();
      }
      if (ev.key === "Escape") this.setState({ sample: null });
    },
  };
}
