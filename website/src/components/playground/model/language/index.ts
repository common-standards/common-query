import { inference } from "./infer.ts";
import { evaluation } from "./evaluate.ts";
import { printer } from "./print.ts";
import { parser } from "./parse.ts";
import { cursor } from "./cursor.ts";
import type { Context } from "./types.ts";
export { describe } from "./input.ts";
export type { Context } from "./types.ts";

/** Bind editing, printing and preview operations to one input snapshot. */
export function expressions({ INPUT, TYPES, ROOT }: Context) {
  return {
    ...inference(TYPES, ROOT),
    ...evaluation(INPUT),
    ...printer(TYPES, ROOT),
    ...parser(TYPES, ROOT),
    ...cursor(INPUT, TYPES, ROOT),
  };
}
