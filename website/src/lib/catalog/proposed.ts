import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

interface ProposedKeyword {
  name: string;
  category: string;
  summary: string;
  behavior: string;
  arguments: string;
  issue: number;
  targetVersion: string;
  input: unknown;
  query: unknown;
  output: unknown;
  draftTypeSpec: string;
  openQuestions: string[];
}

const directory = "src/data/proposed-keywords";
export const proposedKeywords: ProposedKeyword[] = readdirSync(directory)
  .filter((file) => file.endsWith(".json"))
  .map((file) => {
    const entry: ProposedKeyword = JSON.parse(
      readFileSync(join(directory, file), "utf8"),
    );
    if (entry.name !== "$" + file.slice(0, -5)) {
      throw new Error(
        `Proposed keyword name does not match its filename: ${file}`,
      );
    }
    return entry;
  });
