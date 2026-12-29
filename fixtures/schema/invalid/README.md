# Invalid schema fixtures

These cases cover malformed expressions and bare expressions that require a wrapper to validate as complete queries.

- [`array-at-root`](array-at-root.json) — An array is valid as a bare expression. A saved query must wrap it in an object with `commonQueryVersion` and `query`.
- [`literal`](literal.json) — A literal can hold any JSON value, while its operator wrapper must have exactly one key.
- [`unknown-word`](unknown-word.json) — A dollar-prefixed key begins an operator. The query schema rejects an unrecognized operator.
