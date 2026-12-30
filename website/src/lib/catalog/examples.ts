import { globSync, readFileSync } from "node:fs";
import { basename, dirname } from "node:path";
import { expressions } from "./expressions.ts";

const fixturesRoot = "../fixtures/evaluation/valid";

export const jsonTypes = [
  "array",
  "boolean",
  "null",
  "number",
  "object",
  "string",
] as const;
type JsonType = (typeof jsonTypes)[number];

interface FixtureQuery {
  commonQueryVersion: string;
  metadata: { title: string; description?: string };
  query: unknown;
  requires?: { features?: string[]; transforms?: Record<string, unknown> };
}

const knownKeywords = new Set(expressions.map(({ name }) => name));

function jsonType(value: unknown): JsonType {
  if (value === null) return "null";
  if (Array.isArray(value)) return "array";
  return typeof value as Exclude<JsonType, "array" | "null">;
}

function collectKeywords(value: unknown, keywords: Set<string>) {
  if (!value || typeof value !== "object") return;
  if (Array.isArray(value)) {
    for (const item of value) collectKeywords(item, keywords);
    return;
  }
  const entries = Object.entries(value);
  if (entries.length === 1 && knownKeywords.has(entries[0][0])) {
    const [keyword] = entries[0];
    keywords.add(keyword);
    if (keyword === "$literal") return;
  }
  for (const [, child] of entries) collectKeywords(child, keywords);
}

export const fixtureExamples = globSync("**/query.json", { cwd: fixturesRoot })
  .map((file) => {
    const directory = dirname(file);
    const read = (name: string) =>
      JSON.parse(
        readFileSync(`${fixturesRoot}/${directory}/${name}.json`, "utf8"),
      );
    const document: FixtureQuery = read("query");
    const input: unknown = read("input");
    const output: unknown = read("output");
    const keywords = new Set<string>();
    collectKeywords(document.query, keywords);
    return {
      id: basename(directory),
      name: document.metadata.title,
      description: document.metadata.description ?? "",
      input,
      output,
      document,
      inputType: jsonType(input),
      outputType: jsonType(output),
      keywords: [...keywords].sort(),
      features: document.requires?.features ?? [],
      transforms: Object.keys(document.requires?.transforms ?? {}).sort(),
      directory: `fixtures/evaluation/valid/${directory}`,
    };
  })
  .sort((a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id));
