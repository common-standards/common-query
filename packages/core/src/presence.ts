import type { Type } from "@typespec/compiler";

/** Narrow T | null for mapping while preserving the original presence on output. */
export function presentType(type: Type | undefined) {
  if (type?.kind !== "Union") return type;
  const variants = [...type.variants.values()]
    .map((v) => v.type)
    .filter((t) => t.kind !== "Intrinsic" || t.name !== "null");
  return variants.length === 1 ? variants[0] : type;
}
