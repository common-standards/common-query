# Query fixture index

[Shared fixture guide](../../README.md) · [TypeSpec fixture programs](../../../packages/core/README.md#fixture-programs)

Cases are grouped by action, then sorted by input and output shape within each group.

All cases run in TypeScript, Python, and Go. The test hosts supply the transforms declared by each saved query.

[Select and inspect](#select-and-inspect-values) · [Build and reshape](#build-and-reshape-objects) · [Map and reorder](#map-and-reorder-collections) · [Calculate and summarize](#calculate-and-summarize) · [Choose, convert, and format](#choose-convert-and-format-values)

## Select and inspect values

- [Check for a label](has-label/README.md) (object → boolean)
  Check whether the label is present. Remove the key to return false.
- [Check which fields exist](inventory-presence/README.md) (object → object)
  Distinguish missing inventory fields from explicit nulls and empty values.
- [Compare dates and datetimes](date-comparisons/README.md) (object → object)
  Compare calendar dates by day, and datetimes by instant, across time zone offsets.
- [Compare equality and inequality](compare-equality/README.md) (object → object)
  Check whether an order status matches or differs from a known status.
- [Compare numeric order and thresholds](compare-order/README.md) (object → object)
  Check a stock count against lower, equal, and higher thresholds. The equal cases distinguish strict and inclusive comparisons.
- [Check membership in either direction](compare-membership/README.md) (object → object)
  Check whether a shipping region is in a list and whether the list contains a given region.
- [Check whether a key is present](check-key-presence/README.md) (object → object)
  Distinguish a customer who explicitly cleared an email address from one whose record has no email field.
- [Compare JSON types and structures](compare-json-types-and-structure/README.md) (object → object)
  Check whether a numeric supplier ID differs from its text spelling and whether two records match after their keys are reordered.
- [Validate text with a regular expression](match-sku-regex/README.md) (object → object)
  Check that an entire SKU follows the warehouse’s code format.
- [Match paths with a glob](match-import-glob/README.md) (object → object)
  Select top-level CSV files from decoded inbound paths.
- [Read a nested field](read-display-name/README.md) (object → string)
  Use the item’s display name as its listing title.
- [Read a numeric field](read-count/README.md) (object → number)
  Return the on-hand quantity to an inventory dashboard.
- [Compare a value with a threshold](check-reorder-threshold/README.md) (object → boolean)
  Flag stock levels below the reorder point.
- [Check whether every flag is set](check-all-flags/README.md) (object → boolean)
  Ship an order only when it is both paid and packed.
- [Check whether any flag is set](check-any-flag/README.md) (object → boolean)
  Offer fulfillment when an order can be picked up or delivered.
- [Read a present null field](read-explicit-null/README.md) (object → null)
  Preserve a product’s unset discontinuation date.
- [Select a whole record by its maximum field](select-latest-record/README.md) (array → object)
  Return the latest shipment record by its UTC timestamp, including its ID.
- [Read a field from an indexed item](read-first-sku/README.md) (array → string)
  Use the first line’s SKU in an order preview.
- [Check whether any item matches](check-any-row/README.md) (array → boolean)
  Flag a shipment if any line has fewer than ten units.
- [Check whether every row matches](check-all-rows/README.md) (array → boolean)
  Validate that every order line contains a SKU key. One incomplete line makes the result false.
- [Check every item in an empty array](check-all-empty/README.md) (array → boolean)
  Validate an order with no lines. The proposed result is true because no row fails the predicate.
- [Check for a substring](contains-text/README.md) (string → boolean)
  Identify SKUs that contain a particular code.
- [Negate a Boolean](invert-flag/README.md) (boolean → boolean)
  Turn an enabled flag into a disabled flag.
- [Pass through a null value](preserve-null-root/README.md) (null → null)
  Carry a null API payload through a pipeline unchanged.

## Build and reshape objects

- [Nest flat fields](nest-flat-fields/README.md) (object → object)
  Build a shipping address from flat supplier columns.
- [Flatten nested fields](flatten-nested-fields/README.md) (object → object)
  Create warehouse report columns from nested addresses.
- [Rename flat fields](rename-flat-fields/README.md) (object → object)
  Translate a supplier’s item code and stock columns into API field names.
- [Rename a nested field](rename-nested-fields/README.md) (object → object)
  Rename the postal code inside a shipping address.
- [Rename a field and preserve other keys](rename-and-keep-unknown-fields/README.md) (object → object)
  Rename the SKU in a supplier record without dropping its extra metadata.
- [Project selected fields](drop-unselected-fields/README.md) (object → object)
  Publish a product listing without its internal cost.
- [Merge objects with precedence](merge-overrides/README.md) (object → object)
  Apply deployment overrides on top of default settings.
- [Project fields and map a nested list](inventory/README.md) (object → object)
  Build a catalog record with a SKU, optional location, and variant labels.
- [Keep answered form fields](form-answers/README.md) (object → object)
  Keep an explicit false answer. Remove answer from the input to omit it. Empty flags satisfy every condition and satisfy no individual condition. The literal object stays data.
- [Construct nested objects and lists](inventory-nested-output/README.md) (object → object)
  Build a warehouse record with nested metadata and a list of selected values.
- [Omit missing fields and preserve explicit blanks](missing-and-blank/README.md) (object → object)
  Leave unknown fields out of an export while keeping fields explicitly cleared.
- [Remove a field and keep the rest](remove-nested-field/README.md) (object → object)
  Remove a customer email from an export while preserving the rest of the record.
- [Replace a field and keep the rest](replace-nested-field/README.md) (object → object)
  Update a shipment's status while retaining its ID, carrier, and other metadata.
- [Remove a key at any depth](remove-field-at-any-depth/README.md) (object → object)
  Remove internal notes from a report and from each nested row without changing array positions.
- [Zip headers and values into an object](zip-headers-with-values/README.md) (object → object)
  Turn already-decoded headers and row values into named fields.
- [Zip headers with a short row](zip-headers-with-short-row/README.md) (object → object)
  Turn a row with a missing quantity into a record. This fixture shows the padding option, which writes null for the missing cell.
- [Index rows by a field](index-rows-by-key/README.md) (array → object)
  Build a lookup of stock quantities keyed by SKU.
- [Wrap a scalar in an object](wrap-sku/README.md) (string → object)
  Turn a scanned SKU into a record for an inventory API.

## Map and reorder collections

- [Map nested lists](inventory-nested-iteration/README.md) (object → object)
  Reshape inventory groups and the items inside each group.
- [Map with item-local scope](inventory-variant-scope/README.md) (object → object)
  Read each variant’s label without substituting the product label.
- [Pluck values from a nested array](pluck-line-skus/README.md) (object → array)
  List the SKUs from an order’s line items.
- [Turn object keys and values into rows](object-to-entries/README.md) (object → array)
  Export warehouse totals stored under dynamic warehouse keys.
- [Enrich rows from a lookup](enrich-rows-by-lookup/README.md) (object → array)
  Add a product name to each line using its SKU. The unknown SKU stays in the array and gains no productName field.
- [Read the current row and the root](map-with-root-rate/README.md) (object → array)
  Apply a root-level rate to each line amount.
- [Keep an empty array when no items match](filter-no-matches/README.md) (object → array)
  Export an empty result when no rows qualify.
- [Pluck values from a root array](pluck-field-values/README.md) (array → array)
  Extract a list of SKUs from decoded supplier rows.
- [Project a field in each row](project-single-field-objects/README.md) (array → array)
  Export a one-column SKU list while keeping each row an object.
- [Rename fields in each row](rename-fields-per-object/README.md) (array → array)
  Convert supplier CSV rows to a catalog API’s field names.
- [Filter rows by a condition](filter-rows/README.md) (array → array)
  Keep items that need replenishment.
- [Flatten nested arrays](flatten-order-lines/README.md) (array → array)
  Combine lines from several orders into one shipment list.
- [Slice a range of items](slice-items/README.md) (array → array)
  Preview a short window of rows from an export.
- [Sort by decimals, dates, and datetimes](sort-typed-keys/README.md) (array → object)
  Order text by its value instead of its characters.
- [Sort by priority, then name](sort-priority/README.md) (array → array)
  Sort higher priorities first. When priorities tie, sort by name in ascending order.
- [Sort rows by a field](sort-rows/README.md) (array → array)
  Show the lowest-stock items first.
- [Sort rows descending and preserve ties](sort-rows-descending/README.md) (array → array)
  Show higher-stock items first while keeping tied rows in input order.
- [Keep unique values in input order](deduplicate-values/README.md) (array → array)
  List each shipping region once.
- [Map a predicate over mixed values](classify-mixed-values/README.md) (array → array)
  Show which entries in an imported list are nonblank.
- [Zip arrays by position](zip-arrays/README.md) (array → array)
  Pair a column of SKUs with a column of quantities.

## Calculate and summarize

- [Calculate a field in an object projection](convert-units/README.md) (object → object)
  Export package weights in grams.
- [Calculate the remaining balance](remaining-balance/README.md) (object → number)
  Subtract each amount from a starting value. An empty list leaves it unchanged.
- [Calculate a unit price](unit-price/README.md) (object → number)
  Divide one number by another. A zero divisor raises an error.
- [Arithmetic boundaries](arithmetic-boundaries/README.md) (object → object)
  Divide one by three and subtract an empty list. The missing adjustment omits the ratio and leaves the balance unchanged.
- [Count items in a nested array](count-nested-items/README.md) (object → number)
  Count all line item positions on an order, including an explicit null.
- [Add values from sibling fields](sum-fields/README.md) (object → number)
  Add materials and labor costs on an estimate.
- [Sum a field across a nested array](sum-nested-row-field/README.md) (object → number)
  Total the recorded amounts on an invoice.
- [Calculate a value per row and sum the results](sum-calculated-row-values/README.md) (object → number)
  Multiply quantity by unit price on each invoice line, then add the line totals.
- [Combine aggregate results in an object](summarize-inventory/README.md) (array → object)
  Return row count and unit total in an inventory report.
- [Group and sum by a field](group-rows-by-warehouse/README.md) (array → object)
  Report total stock per warehouse.
- [Apply arithmetic to each item](double-numbers/README.md) (array → array)
  Double the quantities in a batch.
- [Sum a list of numbers](sum-numbers/README.md) (array → number)
  Total inventory adjustments, including deductions.
- [Sum a field across rows](sum-rows/README.md) (array → number)
  Total the units across inventory rows.
- [Count items in a mixed array](count-nonblank-mixed-values/README.md) (array → number)
  Count populated answers in a decoded list, including zero and false.
- [Convert units on a scalar input](convert-kilograms-to-grams/README.md) (number → number)
  Convert a standalone package weight to grams.
- [Round a number](round-decimal/README.md) (number → number)
  Report a measurement to one decimal place.

See the [proposed output dependency cases](../proposed/README.md) for calculations that read other calculated fields.

## Choose, convert, and format values

- [Return a constant](return-constant/README.md) (null → string)
  Return a plain string without wrapping it in a keyword.
- [Return a fixed label](fixed-label/README.md) (string → string)
  Return the same label regardless of the input.
- [Select a branch and omit an absent result](inventory-branch-selection/README.md) (object → object)
  Emit a status field only when its condition selects a value.
- [Select an alternative branch](inventory-status/README.md) (object → object)
  Show an out-of-stock label and retain the explicit null shipment date.
- [Default an absent field](default-missing-label/README.md) (object → string)
  Label an unnamed item “Untitled.”
- [Combine fields into a string](format-display-label/README.md) (object → string)
  Build a catalog label from a SKU and product name.
- [Recover from an invalid numeric value](recover-failed-number-conversion/README.md) (array → array)
  Parse quantity strings and flag an invalid value without losing its position or interrupting the batch.
- [Join strings with a separator](join-values/README.md) (array → string)
  Display shipping regions in a comma-separated label.
- [Convert text to upper and lower case](change-case/README.md) (string → object)
  Create a display code and a normalized lookup key.
- [Split a string into an array](split-on-delimiter/README.md) (string → array)
  Turn a pipe-delimited list of shipping regions into separate values.
- [Trim a string](trim-whitespace/README.md) (string → string)
  Clean up a SKU copied from a spreadsheet.
- [Reformat a UTC timestamp](format-utc-timestamp/README.md) (string → string)
  Turn an ISO 8601 event timestamp into a short UTC label for a report.
- [Trim and normalize case](normalize-case-and-whitespace/README.md) (string → string)
  Normalize an imported warehouse key before comparing it.
- [Replace text matched by a regular expression](replace-text-with-regex/README.md) (string → string)
  Replace spaces in a SKU with hyphens.
- [Convert text to a number](parse-numeric-string/README.md) (string → number)
  Parse a quantity from text before doing arithmetic.
- [Convert a UTC timestamp to epoch seconds](parse-utc-timestamp/README.md) (string → number)
  Convert an ISO 8601 UTC timestamp to seconds since the Unix epoch for an event export.
- [Convert text to a Boolean](parse-boolean-string/README.md) (string → boolean)
  Convert the decoded text false to the Boolean false.
- [Format a number as a string](format-decimal/README.md) (number → string)
  Display a price with two decimal places.
- [Format an epoch timestamp as a UTC date](format-utc-date/README.md) (number → string)
  Show an event's UTC calendar date in a daily report.
- [Map a Boolean to a label](select-status-label/README.md) (boolean → string)
  Show an account as active or inactive.
- [Default a null input](use-default-label/README.md) (null → string)
  Display a placeholder for a null title.
