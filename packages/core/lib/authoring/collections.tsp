namespace CommonQuery.Expr;

/**
 * Evaluate `Return` for each item and collect the results in input order. If your
 * query returns a named array, you can leave out `Return` and put `@value`
 * on the fields of its item model.
 *
 * @example Use this expression in `@value`
 * ```typespec
 * model Row { sku: string; }
 * alias SKUs = Each<$$INPUT<Row[]>, Row.sku>;
 * ```
 *
 * Emitted expression
 * ```json
 * {"$each":{"items":{"$get":"$$INPUT"},"return":{"$get":"sku"}}}
 * ```
 *
 * Input `[{"sku":"A"},{"sku":"B"}]` gives you `["A","B"]`.
 */
model Each<Items, Return = never> {}

/**
 * Return the array length, including entries that are null or empty.
 *
 * @example Use this expression in `@value`
 * ```typespec
 * alias Length = Count<$$INPUT<(string | null)[]>>;
 * ```
 *
 * Emitted expression
 * ```json
 * {"$count":{"$get":"$$INPUT"}}
 * ```
 *
 * Input `["",null,"A"]` gives you `3`.
 */
model Count<Values> {}
