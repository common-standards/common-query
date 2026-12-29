# Query fixture index

[Shared fixture guide](../../README.md) · [TypeSpec fixture programs](../../../packages/core/README.md#fixture-programs)

Cases are grouped by action, then sorted by input and output shape within each group.

All cases run in TypeScript, Python, and Go. The test hosts supply the transforms declared by each saved query.

[Select and inspect](#select-and-inspect-values) · [Build and reshape](#build-and-reshape-objects) · [Choose, convert, and format](#choose-convert-and-format-values)

## Select and inspect values

- [Check for a label](object/boolean/has-label/README.md) (object → boolean)
  Check whether the label is present. Remove the key to return false.
- [Check which fields exist](object/object/inventory-presence/README.md) (object → object)
  Distinguish missing inventory fields from explicit nulls and empty values.
- [Compare equality and inequality](object/object/compare-equality/README.md) (object → object)
  Check whether an order status matches or differs from a known status.
- [Compare numeric order and thresholds](object/object/compare-order/README.md) (object → object)
  Check a stock count against lower, equal, and higher thresholds. The equal cases distinguish strict and inclusive comparisons.
- [Check membership in either direction](object/object/compare-membership/README.md) (object → object)
  Check whether a shipping region is in a list and whether the list contains a given region.
- [Check whether a key is present](object/object/check-key-presence/README.md) (object → object)
  Distinguish a customer who explicitly cleared an email address from one whose record has no email field.
- [Compare JSON types and structures](object/object/compare-json-types-and-structure/README.md) (object → object)
  Check whether a numeric supplier ID differs from its text spelling and whether two records match after their keys are reordered.
- [Read a nested field](object/string/read-display-name/README.md) (object → string)
  Use the item’s display name as its listing title.
- [Read a numeric field](object/number/read-count/README.md) (object → number)
  Return the on-hand quantity to an inventory dashboard.
- [Compare a value with a threshold](object/boolean/check-reorder-threshold/README.md) (object → boolean)
  Flag stock levels below the reorder point.
- [Check whether every flag is set](object/boolean/check-all-flags/README.md) (object → boolean)
  Ship an order only when it is both paid and packed.
- [Check whether any flag is set](object/boolean/check-any-flag/README.md) (object → boolean)
  Offer fulfillment when an order can be picked up or delivered.
- [Read a present null field](object/null/read-explicit-null/README.md) (object → null)
  Preserve a product’s unset discontinuation date.
- [Read a field from an indexed item](array/string/read-first-sku/README.md) (array → string)
  Use the first line’s SKU in an order preview.
- [Negate a Boolean](boolean/boolean/invert-flag/README.md) (boolean → boolean)
  Turn an enabled flag into a disabled flag.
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
- [Keep answered form fields](object/object/form-answers/README.md) (object → object)
  Keep an explicit false answer. Remove answer from the input to omit it. Empty flags satisfy every condition and satisfy no individual condition. The literal object stays data.
- [Construct nested objects and lists](object/object/inventory-nested-output/README.md) (object → object)
  Build a warehouse record with nested metadata and a list of selected values.
- [Wrap a scalar in an object](string/object/wrap-sku/README.md) (string → object)
  Turn a scanned SKU into a record for an inventory API.

## Choose, convert, and format values

- [Return a constant](null/string/return-constant/README.md) (null → string)
  Return a plain string without wrapping it in a keyword.
- [Return a fixed label](string/string/fixed-label/README.md) (string → string)
  Return the same label regardless of the input.
- [Select an alternative branch](object/object/inventory-status/README.md) (object → object)
  Show an out-of-stock label and retain the explicit null shipment date.
- [Default an absent field](object/string/default-missing-label/README.md) (object → string)
  Label an unnamed item “Untitled.”
- [Map a Boolean to a label](boolean/string/select-status-label/README.md) (boolean → string)
  Show an account as active or inactive.
- [Default a null input](null/string/use-default-label/README.md) (null → string)
  Display a placeholder for a null title.
