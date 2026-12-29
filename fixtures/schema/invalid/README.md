# Invalid schema fixtures

These cases cover malformed expressions and bare expressions that require a wrapper to validate as complete queries.

- [`array-at-root`](array-at-root.json) — An array is valid as a bare expression. A saved query must wrap it in an object with `commonQueryVersion` and `query`.
- [`get`](get.json) — A field path must be a non-empty string.
- [`literal`](literal.json) — A literal can hold any JSON value, while its operator wrapper must have exactly one key.
- [`mixed-word-and-field`](mixed-word-and-field.json) — An operator object has exactly one key. A field lookup cannot be mixed with an ordinary property.
- [`unknown-word`](unknown-word.json) — A dollar-prefixed key begins an operator. The query schema rejects an unrecognized operator.
- [`word-at-root`](word-at-root.json) — An operator is valid as a bare expression. A saved query must wrap it in an object with `commonQueryVersion` and `query`.
