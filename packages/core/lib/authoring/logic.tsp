namespace CommonQuery.Expr;

/**
 * Compare two values using a CommonQuery comparison operator. The result
 * is Boolean. Pass As.decimal to interpret numeric strings as exact decimals.
 *
 * @example Use this expression in `@value`
 * ```typespec
 * model Row { quantity: numeric; }
 * alias Reorder = Is<Row.quantity, "lt", 10>;
 * ```
 *
 * Emitted expression
 * ```json
 * {"$is":{"left":{"$get":"quantity"},"operator":"lt","right":10}}
 * ```
 *
 * Input `{"quantity":4}` gives you `true`.
 */
model Is<
  Left,
  Operator extends Op | valueof CommonQuery.Vocabulary.Comparison,
  Right,
  Interpretation extends As | valueof "decimal" = never
> {}

/**
 * Check whether there's a value. An explicit null, an empty list or
 * string, zero, and false all count as present.
 *
 * @example Use this expression in `@value`
 * ```typespec
 * model Row { bin?: string | null; }
 * alias HasBin = Exists<Row.bin>;
 * ```
 *
 * Emitted expression
 * ```json
 * {"$exists":{"$get":"bin"}}
 * ```
 *
 * Input `{"bin":null}` gives you `true`. An input of `{}` returns `false`.
 */
model Exists<Value> {}

enum Op { eq, lt, lte, gt, gte, in, like }

/** Explicit interpretation of comparison operands. */
enum As { decimal }
