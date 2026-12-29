interface Decimal {
  digits: bigint;
  scale: number;
}

export function decimal(value: unknown, location: string): Decimal {
  const text =
    (typeof value === "number" && Number.isFinite(value)) ||
    typeof value === "string"
      ? String(value)
      : "";
  const match = /^([+-]?)(\d+)(?:\.(\d+))?(?:e([+-]?\d+))?$/i.exec(text);
  if (!match || Math.abs(Number(match[4] ?? 0)) > 308)
    throw new Error(`${location}: expected a decimal number`);
  const fraction = match[3] ?? "";
  return {
    digits: BigInt(match[1] + match[2] + fraction),
    scale: fraction.length - Number(match[4] ?? 0),
  };
}

function power(exponent: number): bigint {
  return 10n ** BigInt(exponent);
}

/** Compare two exact decimals without converting to binary64. */
export function compareDecimal(a: Decimal, b: Decimal): number {
  const scale = Math.max(a.scale, b.scale);
  const left = a.digits * power(scale - a.scale);
  const right = b.digits * power(scale - b.scale);
  return left < right ? -1 : left > right ? 1 : 0;
}
