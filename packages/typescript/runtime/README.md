# CommonQuery for TypeScript

Call `evaluateQuery` with the whole parsed query and the value you want to
query. Here, the query is a constant, so it returns the same label for any input.

```ts
import { evaluateQuery } from "@common-query/runtime";

const result = evaluateQuery({ commonQueryVersion: "0.1.0", query: "In stock" }, null);
// { present: true, value: "In stock" }
```

Check `result.present` before reading `result.value`.

Reading JSON from a file? Use `parseData` to turn the text into a value and
`serializeData` to turn the result back into JSON. For another format, pass
your codec as the second argument. It can implement `decode(source)`,
`encode(value)`, or both. [Built-in JSON codec](src/document/formats/json.ts)

For an example that starts with a query file and prints the result, see
the runtime guide. [Run an emitted query](../../../website/src/content/docs/runtimes.md#run-an-emitted-query)
