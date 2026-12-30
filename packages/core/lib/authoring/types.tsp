namespace CommonQuery;

/**
 * A decimal number stored as text, such as "1250.00", so it doesn't lose digits.
 * Is and Sort compare fields of this type as decimals unless you test for null
 * or an empty string. Extend it for amounts that have their own rules.
 *
 * @example Compare an amount without naming As.decimal
 * ```typespec
 * model Row { amount: DecimalString; }
 * alias Large = Is<Row.amount, "gt", 1000>;
 * ```
 *
 * Emitted expression
 * ```json
 * {"$is":{"left":{"$get":"amount"},"operator":"gt","right":1000,"as":"decimal"}}
 * ```
 *
 * Input `{"amount":"1250.00"}` gives you `true`.
 */
scalar DecimalString extends string;
