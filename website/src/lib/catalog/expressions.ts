import { readFileSync } from "node:fs";
import { proposedKeywords } from "./proposed.ts";

export interface Expression {
  name: string;
  description: string;
  category: string;
  example: string;
  arguments: Record<string, { description: string }>;
}

const { expressions }: { expressions: Expression[] } = JSON.parse(
  readFileSync("public/reference/reference.json", "utf8"),
);

const entries = [
  ...expressions.map(({ name, category, description, arguments: args }) => ({
    name,
    category,
    description,
    status: "available" as const,
    keywords: Object.entries(args)
      .flatMap(([key, arg]) => [key, arg.description])
      .join(" "),
  })),
  ...proposedKeywords.map(({ name, category, summary, arguments: args }) => ({
    name,
    category,
    description: summary.replaceAll("`", ""),
    status: "proposed" as const,
    keywords: args,
  })),
];

export const groups = Object.entries(
  Object.groupBy(entries, (item) => item.category),
).map(([id, items]) => ({
  id,
  title: id[0].toUpperCase() + id.slice(1),
  entries: items!
    .map((entry) => ({
      ...entry,
      href: `/expressions/${entry.name.slice(1)}/`,
    }))
    .sort((a, b) => a.name.localeCompare(b.name)),
}));

export { expressions };
