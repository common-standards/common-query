# CommonQuery for Python

Call `evaluate_query` with the whole parsed query and the value you want to
query. Here, the query is a constant, so it returns the same label for any input.

```python
from common_query import evaluate_query

result = evaluate_query({"commonQueryVersion": "0.1.0", "query": "In stock"}, None)
# EvaluationResult(present=True, value="In stock")
```

Check `result.present` before using `result.value`.

Reading JSON from a file? Use `parse_data` to turn the text into a value and
`serialize_data` to turn the result back into JSON. For another format,
pass your codec as the second argument. It can implement `decode(source)`,
`encode(value)`, or both. [Built-in JSON codec](src/common_query/_document/formats/json.py)

For an example that starts with a query file and prints the result, see
the runtime guide. [Run an emitted query](../../../website/src/content/docs/runtimes.md#run-an-emitted-query)
