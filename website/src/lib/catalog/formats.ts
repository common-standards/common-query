import {
  builtInImplementation,
  plannedImplementations,
  type PackageEntry,
} from "./implementations.ts";

export const formats: PackageEntry[] = [
  {
    id: "json",
    name: "JSON",
    description:
      "Parse and serialize JSON with the built-in format in each SDK.",
    status: "preview",
    implementations: [
      builtInImplementation(
        "typescript",
        "jsonFormat",
        "src/format-json.ts",
        "test/format.test.ts",
      ),
      builtInImplementation(
        "python",
        "JsonFormat",
        "src/common_query/_format_json.py",
        "tests/test_format.py",
      ),
      builtInImplementation(
        "go",
        "JSONFormat",
        "format_json.go",
        "format_test.go",
      ),
    ],
  },
  {
    id: "csv",
    name: "CSV",
    description: "Read and write delimited rows with named columns.",
    status: "planned",
    milestone: "0.1.0",
    implementations: plannedImplementations({
      typescript: 77,
      python: 23,
      go: 38,
    }),
  },
  {
    id: "yaml",
    name: "YAML",
    description: "Read and write YAML configuration and data files.",
    status: "planned",
    milestone: "0.1.0",
    implementations: plannedImplementations({
      typescript: 106,
      python: 105,
      go: 42,
    }),
  },
  {
    id: "xml",
    name: "XML",
    description: "Convert XML documents to and from values a query can use.",
    status: "planned",
    implementations: plannedImplementations({
      typescript: 99,
      python: 98,
      go: 41,
    }),
  },
  {
    id: "ndjson",
    name: "NDJSON",
    description: "Read and write one JSON value per line.",
    status: "planned",
    implementations: plannedImplementations({
      typescript: 85,
      python: 84,
      go: 39,
    }),
  },
  {
    id: "parquet",
    name: "Parquet",
    description: "Read and write columnar data in Apache Parquet files.",
    status: "planned",
    implementations: plannedImplementations({
      typescript: 92,
      python: 91,
      go: 40,
    }),
  },
];
