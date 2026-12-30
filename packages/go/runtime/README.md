# CommonQuery for Go

Call `commonquery.EvaluateQuery` with the whole parsed query and the value
you want to query. Here, the query is a constant, so it returns the same label
for any input.

```go
import "github.com/common-standards/common-query/packages/go/runtime"

query := map[string]any{
    "commonQueryVersion": "0.1.0",
    "query": "In stock",
}
output, present, err := commonquery.EvaluateQuery(query, nil)
// "In stock", true, nil
```

Handle `err`, then check `present` before using the result. If `present` is
true and the value is `nil`, the query returned JSON null.

Use `ParseData` to read JSON and `SerializeData` to write it. For another
format, pass a `DataParser` to `ParseDataWith` or a `DataSerializer` to
`SerializeDataWith`. [Built-in JSON format](format_json.go)

For an example that starts with a query file and prints the result, see
the runtime guide. [Run an emitted query](../../../website/src/content/docs/runtimes.md#run-an-emitted-query)
