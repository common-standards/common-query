---
title: Python SDK
description: Public functions, results, and format protocols in common_query.
---

## Evaluation

```python
def evaluate_query(
    query: Any, input_data: Any, transforms: Transforms | None = None
) -> EvaluationResult: ...

@dataclass(frozen=True)
class EvaluationResult:
    present: bool
    value: Any = None

Transform = Callable[[Any, dict[str, Any]], Any]
Transforms = Mapping[str, Transform]
```

| Export | Behavior |
| --- | --- |
| `evaluate_query` | Validates a decoded query document and runs it against `input_data`. It raises on invalid queries or input to an expression. |
| `EvaluationResult` | Inspect `present` first. `value` can be `None` for both absence and an explicit JSON null. |
| `Transform` | Callback receiving the decoded input and a parameter dictionary after contract validation. |
| `Transforms` | Maps names from `requires.transforms` to callbacks. |

## Formats

```python
def parse_data(source: str) -> Any: ...
def parse_data(source: S, data_format: DataParser[S]) -> Any: ...
def serialize_data(value: Any) -> str: ...
def serialize_data(value: Any, data_format: DataSerializer[S]) -> S: ...
```

| Export | Behavior |
| --- | --- |
| `parse_data` | Decodes a value using `JsonFormat` or the supplied parser. |
| `serialize_data` | Encodes a value using `JsonFormat` or the supplied serializer. |
| `DataParser[S]` | Protocol with `parse(source: S) -> Any`. |
| `DataSerializer[S]` | Protocol with `serialize(value: Any) -> S`. |
| `Format[S]` | Combines the parser and serializer protocols for the same serialized type. |
| `JsonFormat` | Built-in `Format[str]` implementation. |

[Run a query](/guides/run-a-query/) · [Python catalog entry](/catalog/runtimes/python/)
