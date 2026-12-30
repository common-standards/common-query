import type { Context, Environment, Scope } from "../language/types.ts";
export interface EditorOptions extends Context {
  title: string;
  initialName: string;
  traceRoot: HTMLElement | null;
  change: (query: unknown) => void;
  selectPanel: (view: string) => void;
}
export interface State {
  query: unknown;
  past: unknown[];
  lastKey: string;
  pick: number;
  name: string;
  at: string[];
  col: string;
  caret: number;
  open: boolean;
  hi: number | null;
  drafts: Record<string, string>;
  blanks: Record<string, boolean>;
  shut: Record<string, boolean>;
  sample: string | null;
  sampleError: string;
}
export interface Row {
  close?: false;
  e: unknown;
  src: unknown;
  path: string[];
  key: string | null;
  id: string;
  parent: string[];
  indent: number;
  env: Environment;
  s: Scope;
  into: string[] | null;
  text: string;
  long: boolean;
  nests: boolean;
  fo: boolean;
  fv: boolean;
}
export interface ClosingRow {
  close: true;
  text?: never;
  of: Row;
  indent: number;
}
export interface Suggestion {
  text: string;
  hint: string;
  paint: string[];
  cut: number;
  put?: string;
  act?: () => void;
  wrap?: string;
  span?: number[] | null;
  disabled?: string;
}
export interface Menu {
  items: Suggestion[];
  hi: number;
}
export type TextEvent = Event & { currentTarget: HTMLTextAreaElement };
export type KeyEvent = KeyboardEvent & { currentTarget: HTMLTextAreaElement };
