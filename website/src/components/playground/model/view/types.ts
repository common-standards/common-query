import type { ModelEditor } from "../editor/component.ts";
export type View = ReturnType<ModelEditor["renderVals"]>;
export type Line = View["lines"][number];
export type Field = Extract<Line, { isField: true }>;
