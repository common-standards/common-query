import { isDataObject } from "./value.js";

const supportedFeatures = new Set([
  "computed-boolean-lists",
  "typed-comparisons",
]);

/** Check the document and return its expression. */
export function prepareQuery(query: unknown): unknown {
  if (!isDataObject(query) || !Object.hasOwn(query, "query"))
    throw new Error(
      "Expected a query object with commonQueryVersion and query.",
    );
  if (query.commonQueryVersion !== "0.1.0")
    throw new Error("Unsupported CommonQuery version. Expected 0.1.0.");
  if (Object.hasOwn(query, "metadata") && !isDataObject(query.metadata))
    throw new Error("Query metadata must be an object.");
  if (!Object.hasOwn(query, "requires")) return query.query;

  const requires = query.requires;
  if (!isDataObject(requires))
    throw new Error("Query requires must be an object.");
  if (Object.hasOwn(requires, "features")) {
    if (!Array.isArray(requires.features))
      throw new Error("Required features must be an array.");
    for (const feature of requires.features) {
      if (typeof feature !== "string" || !supportedFeatures.has(feature))
        throw new Error(`Unsupported required feature: ${String(feature)}.`);
    }
  }

  if (Object.hasOwn(requires, "transforms"))
    throw new Error("Registered transforms are not supported yet.");
  return query.query;
}
