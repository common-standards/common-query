import type { PackageEntry } from "./implementations.ts";

const jsonExamples = {
  typescript: `import { jsonFormat, parseData, serializeData } from "@common-query/runtime";

const input = parseData('{"sku":"A123"}', jsonFormat);
const output = serializeData(input, jsonFormat);
console.log(output); // {"sku":"A123"}`,
  python: `from common_query import JsonFormat, parse_data, serialize_data

json_format = JsonFormat()
input_data = parse_data('{"sku":"A123"}', json_format)
output = serialize_data(input_data, json_format)
print(output)`,
  go: `package main

import (
	"fmt"
	"log"

	commonquery "github.com/common-standards/common-query/packages/go/runtime"
)

func main() {
	format := commonquery.JSONFormat{}
	input, err := commonquery.ParseDataWith([]byte(\`{"sku":"A123"}\`), format)
	if err != nil {
		log.Fatal(err)
	}

	output, err := commonquery.SerializeDataWith(input, format)
	if err != nil {
		log.Fatal(err)
	}
	fmt.Println(string(output))
}`,
};

function customFormatExamples(id: string) {
  const file = `inventory.${id}`;
  const binary = id === "parquet";
  const tsSource = binary ? "Uint8Array" : "string";
  const pySource = binary ? "bytes" : "str";
  return {
    typescript: `import { readFile } from "node:fs/promises";
import { parseData, serializeData, type Format } from "@common-query/runtime";

async function roundTrip(format: Format<${tsSource}>): Promise<${tsSource}> {
  const source = await readFile("${file}"${binary ? "" : ', "utf8"'});
  const input = parseData(source, format);
  return serializeData(input, format);
}`,
    python: `from pathlib import Path

from common_query import Format, parse_data, serialize_data

def round_trip(data_format: Format[${pySource}]) -> ${pySource}:
    source = Path("${file}").${binary ? "read_bytes()" : 'read_text(encoding="utf-8")'}
    input_data = parse_data(source, data_format)
    return serialize_data(input_data, data_format)`,
    go: `import (
	"os"

	commonquery "github.com/common-standards/common-query/packages/go/runtime"
)

func roundTrip(format commonquery.Format) ([]byte, error) {
	source, err := os.ReadFile("${file}")
	if err != nil {
		return nil, err
	}
	input, err := commonquery.ParseDataWith(source, format)
	if err != nil {
		return nil, err
	}
	return commonquery.SerializeDataWith(input, format)
}`,
  };
}

const syntax = { typescript: "ts", python: "python", go: "go" } as const;

export function usageExamples(format: PackageEntry) {
  const snippets =
    format.id === "json" ? jsonExamples : customFormatExamples(format.id);
  const supported = new Set(
    format.implementations.map(({ language }) => language),
  );
  return (Object.keys(syntax) as (keyof typeof syntax)[])
    .filter((language) => supported.has(language))
    .map((language) => ({
      language,
      lang: syntax[language],
      code: snippets[language],
    }));
}
