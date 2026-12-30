export function matches(text: string, query: string) {
  const content = text.toLowerCase();
  return query
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .every((word) => content.includes(word));
}

export function matchesFilters(
  values: Record<string, string[]>,
  selected: Record<string, string>,
) {
  return Object.entries(selected).every(
    ([key, value]) => !value || values[key]?.includes(value),
  );
}
