# Invalid schema fixtures

These cases cover malformed expressions and bare expressions that require a wrapper to validate as complete queries.

- [`unknown-word`](unknown-word.json) — A dollar-prefixed key begins an operator. The query schema rejects an unrecognized operator.
