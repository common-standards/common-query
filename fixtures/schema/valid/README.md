# Valid schema fixtures

These expressions cover the serialized vocabulary. The TypeSpec suite also nests each keyword sample in expression argument slots.

- [`exists`](exists.json) — Presence checks accept any expression, including blank literals and nested expressions.
- [`get`](get.json) — A direct reference, a nested path, list selectors, an output-root path, and a quoted field name.
- [`is`](is.json) — Each supported comparison operator, including both directions of membership.
- [`literal`](literal.json) — A literal preserves literals, lists, and objects with operator-looking keys.
