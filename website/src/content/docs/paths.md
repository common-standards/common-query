---
title: Paths and scopes
description: Look up what a path reads, which scopes are available, and which expressions set them.
---

Use [`$get`](/expressions/get/) to read a value with a path, such as
`$$INPUT.lines[0].sku`.

## Parts of a path

A path has an optional scope, followed by the steps to a value:

| Path | Scope | Steps |
| --- | --- | --- |
| `$$INPUT.lines[0].sku` | `$$INPUT` | `lines`, then the first item, then `sku` |
| `$$CURRENT.sku` | `$$CURRENT` | `sku` |
| `sku` | `$$CURRENT`, because the path doesn't name one | `sku` |
| `$$INDEX` | `$$INDEX` | None, so it reads the whole value |

A path without a scope starts at `$$CURRENT`, so `sku` and `$$CURRENT.sku`
are equivalent. A scope name only has a special meaning at the start of a path.

## Scopes

| Scope | Reads | Set by | Language version |
| --- | --- | --- | --- |
| [`$$INPUT`](#input) | The original input | The caller | 0.1.0 |
| [`$$CURRENT`](#current) | The current value | The caller, then `$each`, `$filter`, and `$sort` for each item | 0.1.0 |
| [`$$INDEX`](#index) | The position of the current item | `$each`, `$filter`, and `$sort` | 0.1.0 |
| [`$$VARS`](#vars) | Named values | `$let` | Planned for 0.2.0 |
| [`$$PARAMS`](#params) | The values passed to a definition | `$call` | Planned for 0.2.0 |
| [`$$DATA`](#data) | Reference data | The caller | Planned for 0.2.0 |
| [`$$DOCUMENT`](#document) | The saved query document | The query document | Planned for 0.2.0 |
| [`$$OUTPUT`](#output) | Other fields in the result | The query's output fields | Planned for 0.2.0 |
| [`$$PARENT`](#parent) | To be decided | To be decided | Planned for 0.2.0 |
| [`$$THIS`](#this) | To be decided | To be decided | Planned for 0.2.0 |

Three expressions set `$$CURRENT` and `$$INDEX`, and they only change them for
one argument:

| Expression | Argument evaluated for each item | Argument evaluated once, outside the list |
| --- | --- | --- |
| [`$each`](/expressions/each/) | `return` | `items` |
| [`$filter`](/expressions/filter/) | `where` | `items` |
| [`$sort`](/expressions/sort/) | `by[].value` | `items` |

### `$$INPUT`

The complete input supplied by the caller. It stays the same everywhere in a
query, including inside nested lists.

### `$$CURRENT`

The current value. It starts as the input, and becomes the current item inside
`$each`, `$filter`, and `$sort`. In a nested list, it's the item from the
innermost one.

For example, given this input:

```json
{
  "warehouse": "Boston",
  "lines": [{ "sku": "A123" }, { "sku": "B456" }]
}
```

This expression reads each item's SKU with and without `$$CURRENT`, the
original warehouse, and the item's position:

```json
{
  "$each": {
    "items": { "$get": "lines" },
    "return": {
      "sku": { "$get": "sku" },
      "sameSku": { "$get": "$$CURRENT.sku" },
      "warehouse": { "$get": "$$INPUT.warehouse" },
      "index": { "$get": "$$INDEX" }
    }
  }
}
```

```json
[
  { "sku": "A123", "sameSku": "A123", "warehouse": "Boston", "index": 0 },
  { "sku": "B456", "sameSku": "B456", "warehouse": "Boston", "index": 1 }
]
```

### `$$INDEX`

The position of the current item in the innermost list, starting at 0. It's
missing outside a list. In `$sort`, it's the item's position before sorting.

## Planned scopes

These scopes aren't available yet, and a query that uses one reports an error.
Their behavior can still change.

### `$$VARS`

The values named by the closest
[`$let`](https://github.com/common-standards/common-query/issues/190), and any
`$let` around it.

### `$$PARAMS`

The values passed to a reusable definition by
[`$call`](https://github.com/common-standards/common-query/issues/189).

### `$$DATA`

Reference data that the caller supplies separately from the input, such as a
[shared table of labels](https://github.com/common-standards/common-query/issues/112).

### `$$DOCUMENT`

The [saved query document](https://github.com/common-standards/common-query/issues/187),
including its metadata.

### `$$OUTPUT`

[Other fields in the result](https://github.com/common-standards/common-query/issues/191),
so that one calculated field can use another.

### `$$PARENT`

Reserved for reading an
[enclosing item](https://github.com/common-standards/common-query/issues/182)
from a nested list.

### `$$THIS`

Reserved. Its [meaning](https://github.com/common-standards/common-query/issues/182)
hasn't been decided.

## Steps

| Path | Reads |
| --- | --- |
| `address.city` | A nested field |
| `lines[0].sku` | A field on the first item |
| `lines[-1].sku` | A field on the last item |
| `["A.1"]` | A field with a period in its name |
| `query.$field` | A field with a dollar sign in its name |
| `["$$INPUT"]` | A field with the same name as a scope |

A path doesn't read across a list, so `lines.sku` is missing when `lines` is a
list. Use `$each` to read a field from every item, or `$filter` with `$$INDEX`
to select a range of items.

## Missing values

A path returns a missing value when a field or list position isn't there. This
is different from null, which a path returns when the field is there and its
value is null.

| Input | Path | Result |
| --- | --- | --- |
| `{ "bin": null }` | `bin` | Null |
| `{}` | `bin` | Missing |
| `{ "lines": [] }` | `lines[0].sku` | Missing |

Use [`$exists`](/expressions/exists/) to tell them apart.
