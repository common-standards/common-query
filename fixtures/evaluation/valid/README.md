# Query fixture index

[Shared fixture guide](../../README.md) · [TypeSpec fixture programs](../../../packages/core/README.md#fixture-programs)

Cases are grouped by action, then sorted by input and output shape within each group.

All cases run in TypeScript, Python, and Go. The test hosts supply the transforms declared by each saved query.

[Select and inspect](#select-and-inspect-values) · [Build and reshape](#build-and-reshape-objects) · [Choose, convert, and format](#choose-convert-and-format-values)

## Select and inspect values

- [Read a nested field](object/string/read-display-name/README.md) (object → string)
  Use the item’s display name as its listing title.
- [Read a numeric field](object/number/read-count/README.md) (object → number)
  Return the on-hand quantity to an inventory dashboard.
- [Read a present null field](object/null/read-explicit-null/README.md) (object → null)
  Preserve a product’s unset discontinuation date.
- [Read a field from an indexed item](array/string/read-first-sku/README.md) (array → string)
  Use the first line’s SKU in an order preview.
- [Pass through a null value](null/null/preserve-null-root/README.md) (null → null)
  Carry a null API payload through a pipeline unchanged.

## Build and reshape objects

- [Nest flat fields](object/object/nest-flat-fields/README.md) (object → object)
  Build a shipping address from flat supplier columns.
- [Flatten nested fields](object/object/flatten-nested-fields/README.md) (object → object)
  Create warehouse report columns from nested addresses.
- [Rename flat fields](object/object/rename-flat-fields/README.md) (object → object)
  Translate a supplier’s item code and stock columns into API field names.
- [Rename a nested field](object/object/rename-nested-fields/README.md) (object → object)
  Rename the postal code inside a shipping address.
- [Project selected fields](object/object/drop-unselected-fields/README.md) (object → object)
  Publish a product listing without its internal cost.
- [Construct nested objects and lists](object/object/inventory-nested-output/README.md) (object → object)
  Build a warehouse record with nested metadata and a list of selected values.
- [Wrap a scalar in an object](string/object/wrap-sku/README.md) (string → object)
  Turn a scanned SKU into a record for an inventory API.

## Choose, convert, and format values

- [Return a constant](null/string/return-constant/README.md) (null → string)
  Return a plain string without wrapping it in a keyword.
- [Return a fixed label](string/string/fixed-label/README.md) (string → string)
  Return the same label regardless of the input.
