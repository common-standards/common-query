# Query fixture index

[Shared fixture guide](../../README.md) · [TypeSpec fixture programs](../../../packages/core/README.md#fixture-programs)

Cases are grouped by action, then sorted by input and output shape within each group.

All cases run in TypeScript, Python, and Go. The test hosts supply the transforms declared by each saved query.

[Choose, convert, and format](#choose-convert-and-format-values)

## Choose, convert, and format values

- [Return a constant](null/string/return-constant/README.md) (null → string)
  Return a plain string without wrapping it in a keyword.
- [Return a fixed label](string/string/fixed-label/README.md) (string → string)
  Return the same label regardless of the input.
