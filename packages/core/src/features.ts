function isTyped(value: unknown) {
  return !!value && typeof value === "object" && "as" in value;
}

/** Collect required capabilities from evaluated expression syntax. */
export function expressionFeatures(query: unknown): string[] {
  const features = new Set<string>();
  function visit(value: unknown) {
    if (Array.isArray(value)) {
      value.forEach(visit);
    } else if (value && typeof value === "object") {
      if (Object.hasOwn(value, "$literal")) return;
      const fields = value as Record<string, unknown>;
      const comparison = fields.$is;
      const sort = fields.$sort as { by?: unknown } | undefined;
      const criteria = Array.isArray(sort?.by) ? sort.by : [];
      if ([comparison, ...criteria].some(isTyped))
        features.add("typed-comparisons");
      if ("$transform" in fields) {
        const transform = fields.$transform as { value: unknown };
        visit(transform.value);
      } else {
        Object.values(fields).forEach(visit);
      }
    }
  }
  visit(query);
  return [...features];
}
