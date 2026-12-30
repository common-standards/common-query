import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { evaluateQuery } from "@common-query/runtime";
import { fixtureExamples } from "../catalog/examples.ts";
import { expressions } from "../catalog/expressions.ts";
import { variations } from "./variations.ts";
import { transforms } from "./transforms.ts";
import type { Example } from "./store";

/** Read and verify shared examples at build time, from the website package. */
const originalExamples = [
  fixture(
    "pluck-field-values",
    "Change item_code to quantity to return the stock count for each row.",
  ),
  fixture(
    "filter-rows",
    "Change the threshold from 10 to 15 to include more inventory rows.",
  ),
  fixture(
    "summarize-inventory",
    "Change a quantity in the input and watch the total units update.",
  ),
  fixture(
    "double-numbers",
    "Change the multiplier from 2 to 3 to triple each number.",
  ),
  fixture(
    "rename-fields-per-object",
    "Rename units to stock in the mapping and inspect the output keys.",
  ),
  fixture(
    "map-with-root-rate",
    "Change the root rate to apply it to every line.",
  ),
  fixture(
    "read-display-name",
    "Change item.name to item to return the entire object.",
  ),
  fixture(
    "read-first-sku",
    "Change [0] to [1] to read the second product code.",
  ),
  fixture(
    "slice-items",
    "Change the lower bound from 1 to 0 to include the first item.",
  ),
  fixture(
    "sort-priority",
    "Change the first order to asc. Ties still sort by name.",
  ),
  fixture("sort-rows-descending", "Change desc to asc to reverse the order."),
  fixture("sum-rows", "Change a row to update the total."),
  fixture("sum-fields", "Try adding another number to the list."),
  fixture("check-all-empty", "Try the same condition on a nonempty array."),
  fixture("default-missing-label", "Add the missing label to the input."),
  fixture("use-default-label", "Replace null with a string."),
  fixture("filter-no-matches", "Set include to true for one row."),
  fixture("split-on-delimiter", "Change the separator and the input together."),
  fixture(
    "form-answers",
    "Remove answer to omit it, or set it to false to keep an explicit response.",
  ),
  ...variations.map(({ expected, ...example }) => {
    assert.deepEqual(
      evaluateQuery(example.query, example.input, transforms),
      { present: true, value: expected },
      example.id,
    );
    return example;
  }),
];

export const featuredExamples = [
  fixture(
    "inventory",
    "Adapt the field mapping for a different inventory schema.",
  ),
  fixture(
    "summarize-inventory",
    "Change a quantity to update the total units.",
  ),
  fixture(
    "inventory-status",
    "Change the stock count to test the status rule.",
  ),
  fixture(
    "form-answers",
    "Set an answer to false to test that the submitted record keeps it.",
  ),
];

export const examples = [...originalExamples];
for (const { example, description } of expressions) {
  const item = fixture(
    example.replace(/^evaluation\/valid\//, ""),
    description,
  );
  const existing = examples.find(({ id }) => id === item.id);
  if (existing) assert.deepEqual(item.query, existing.query, example);
  else examples.push(item);
}

export function canRunInPlayground(requiredTransforms: string[]) {
  return requiredTransforms.every((name) => Object.hasOwn(transforms, name));
}

const referenceExamples = [...examples];
const exampleIds = new Set(examples.map(({ id }) => id));
for (const entry of fixtureExamples) {
  if (exampleIds.has(entry.id) || !canRunInPlayground(entry.transforms))
    continue;
  examples.push(fixture(entry.id, entry.description));
}

/** Keep the documented example first and offer other uses of the same operator. */
export function examplesFor(operator: string, fixtureId: string) {
  const matches = referenceExamples.filter(({ query }) =>
    Object.hasOwn((query as { query: object }).query, operator),
  );
  const primary = matches.find(({ id }) => id === fixtureId);
  if (!primary) throw new Error("Missing example for " + operator);
  return [primary, ...matches.filter((item) => item !== primary)];
}

function fixture(path: string, hint: string): Example {
  const read = (file: string) =>
    JSON.parse(
      readFileSync(
        resolve("../fixtures/evaluation/valid", path, file + ".json"),
        "utf8",
      ),
    );
  const input = read("input");
  const query = read("query");
  assert.deepEqual(
    evaluateQuery(query, input, transforms),
    { present: true, value: read("output") },
    path,
  );
  return {
    id: path.split("/").pop()!,
    title: query.metadata.title,
    hint,
    input,
    query,
  };
}
