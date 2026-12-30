import { compareDecimal, decimal, type Decimal } from "./decimal.js";

/** A point in time. Dates use midnight UTC and are never mixed with datetimes. */
interface Instant {
  seconds: number;
  /** Digits after the decimal point, without trailing zeros. */
  fraction: string;
}

export type Interpreted = Decimal | Instant;
export type Interpretation = "decimal" | "date" | "datetime";

const timestamp =
  /^(\d{4}-\d{2}-\d{2})T((?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d)(?:\.(\d+))?(?:Z|([+-])([01]\d|2[0-3]):([0-5]\d))$/i;

export function isInterpretation(value: unknown): value is Interpretation {
  return value === "decimal" || value === "date" || value === "datetime";
}

/** Read a present value as the type named by `as`. */
export function interpret(
  value: unknown,
  as: Interpretation,
  location: string,
): Interpreted {
  if (as === "decimal") return decimal(value, location);
  const text = typeof value === "string" ? value : "";
  if (as === "date") {
    const seconds = midnight(text);
    if (seconds === undefined)
      throw new Error(`${location}: expected a calendar date`);
    return { seconds, fraction: "" };
  }
  const match = timestamp.exec(text);
  const day = match && midnight(match[1]);
  if (!match || day == null)
    throw new Error(`${location}: expected a datetime with an offset`);
  const [, , time, fraction = "", sign, hours = "0", minutes = "0"] = match;
  const [h, m, s] = time.split(":").map(Number);
  const offset = (Number(hours) * 60 + Number(minutes)) * 60;
  return {
    seconds: day + h * 3600 + m * 60 + s - (sign === "-" ? -offset : offset),
    fraction: fraction.replace(/0+$/, ""),
  };
}

/** Compare two values that were read with the same interpretation. */
export function compareInterpreted(a: Interpreted, b: Interpreted): number {
  if ("digits" in a && "digits" in b) return compareDecimal(a, b);
  if ("seconds" in a && "seconds" in b)
    return (
      a.seconds - b.seconds ||
      Number(a.fraction > b.fraction) - Number(a.fraction < b.fraction)
    );
  throw new TypeError("Expected matching interpretations");
}

function midnight(text: string): number | undefined {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text) || text.startsWith("0000")) return;
  const date = new Date(`${text}T00:00:00Z`);
  // An impossible day either fails to parse or rolls into the next month.
  if (Number.isNaN(+date) || !date.toISOString().startsWith(text)) return;
  return +date / 1000;
}
