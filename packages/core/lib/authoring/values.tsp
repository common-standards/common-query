namespace CommonQuery.Expr;

/**
 * Return a literal JSON value. Object keys inside the value are treated as
 * data.
 *
 * @example Use this expression in `@value`
 * ```typespec
 * alias Data = Literal<#{ `$get`: "sku" }>;
 * ```
 *
 * Emitted expression
 * ```json
 * {"$literal":{"$get":"sku"}}
 * ```
 *
 * Input `{}` gives you `{"$get":"sku"}`.
 */
model Literal<Value extends valueof unknown> {}
