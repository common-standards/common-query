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

/**
 * Return true when every entry in a Boolean list is true. An empty list
 * returns true.
 *
 * @example Use this expression in `@value`
 * ```typespec
 * model Row { active: boolean; ready: boolean; }
 * alias CanShip = And<[Row.active, Row.ready]>;
 * ```
 *
 * Emitted expression
 * ```json
 * {"$and":[{"$get":"active"},{"$get":"ready"}]}
 * ```
 *
 * Input `{"active":true,"ready":false}` gives you `false`.
 */
model And<Values> {}

/**
 * Return true when any entry in a Boolean list is true. An empty list
 * returns false.
 *
 * @example Use this expression in `@value`
 * ```typespec
 * model Row { pickup: boolean; delivery: boolean; }
 * alias CanFulfill = Or<[Row.pickup, Row.delivery]>;
 * ```
 *
 * Emitted expression
 * ```json
 * {"$or":[{"$get":"pickup"},{"$get":"delivery"}]}
 * ```
 *
 * Input `{"pickup":false,"delivery":true}` gives you `true`.
 */
model Or<Values> {}

/**
 * Invert a Boolean value.
 *
 * @example Use this expression in `@value`
 * ```typespec
 * alias Available = Not<$$INPUT<boolean>>;
 * ```
 *
 * Emitted expression
 * ```json
 * {"$not":{"$get":"$$INPUT"}}
 * ```
 *
 * Input `false` gives you `true`.
 */
model Not<Value> {}

enum Op { eq, lt, lte, gt, gte, in, like }

/** Explicit interpretation of comparison operands. */
enum As { decimal }
