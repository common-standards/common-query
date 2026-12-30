import { languages, type Language } from "./languages.ts";
import type { CatalogEntry } from "./types.ts";

interface SdkSource {
  packageName: string;
  directory: string;
  test: string;
  setup: string;
}

type Sdk = CatalogEntry & {
  id: Language;
} & (
    | { status: "planned"; issue: number }
    | { status: "preview" | "released"; version: string; source: SdkSource }
  );

const version = "0.1.0";
const typescriptPackage = "@common-query/runtime";
const pythonDirectory = "packages/python/runtime";
const goDirectory = "packages/go/runtime";

export const sdks: Sdk[] = [
  {
    id: "typescript",
    name: languages.typescript,
    description:
      "Evaluate queries in the browser or in Node.js with evaluateQuery.",
    status: "preview",
    version,
    source: {
      packageName: typescriptPackage,
      directory: "packages/typescript/runtime",
      test: "test/query.test.ts",
      setup: `pnpm install --frozen-lockfile\npnpm --filter ${typescriptPackage} build`,
    },
  },
  {
    id: "python",
    name: languages.python,
    description: "Run queries on Python values with evaluate_query.",
    status: "preview",
    version,
    source: {
      packageName: "common-query",
      directory: pythonDirectory,
      test: "tests/test_query.py",
      setup: `cd ${pythonDirectory}\nuv sync --frozen`,
    },
  },
  {
    id: "go",
    name: languages.go,
    description: "Run queries on decoded Go values with EvaluateQuery.",
    status: "preview",
    version,
    source: {
      packageName: `github.com/common-standards/common-query/${goDirectory}`,
      directory: goDirectory,
      test: "query_test.go",
      setup: `cd ${goDirectory}\ngo mod download\ngo test ./...`,
    },
  },
  {
    id: "rust",
    name: languages.rust,
    description: "Evaluate queries in Rust.",
    status: "planned",
    issue: 149,
  },
  {
    id: "dotnet",
    name: languages.dotnet,
    description: "Evaluate queries in .NET applications.",
    status: "planned",
    issue: 140,
  },
  {
    id: "kotlin",
    name: languages.kotlin,
    description: "Evaluate queries in Kotlin applications on the JVM.",
    status: "planned",
    issue: 143,
  },
  {
    id: "ruby",
    name: languages.ruby,
    description: "Evaluate queries in Ruby.",
    status: "planned",
    issue: 146,
  },
  {
    id: "scala",
    name: languages.scala,
    description: "Evaluate queries in Scala.",
    status: "planned",
    issue: 152,
  },
];
