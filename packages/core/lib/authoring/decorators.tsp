using TypeSpec.Reflection;

namespace CommonQuery {
  /** Grammar versions supported by the CommonQuery emitter. */
  enum Versions {
    v0_1_0: "0.1.0",
  }

  /**
   * Put this on the model, property, or scalar you want the query to return.
   *
   * @param commonQueryVersion Version of the CommonQuery grammar.
   * @param metadata Optional query metadata, such as a title or application revision.
   * @param requires Optional features required by this query.
   *
   * @example Map a source field to an output field
   * ```typespec
   * model Row { sku: string; }
   *
   * @query(Versions.v0_1_0)
   * @input(Row)
   * model Inventory {
   *   @value(Row.sku)
   *   code: string;
   * }
   * ```
   *
   * `Inventory.query.json` contains
   * ```json
   * {"commonQueryVersion":"0.1.0","query":{"code":{"$get":"sku"}}}
   * ```
   *
   * Input `{"sku":"A123"}` gives you `{"code":"A123"}`.
   */
  extern dec query(
    target: Model | ModelProperty | Scalar,
    commonQueryVersion: valueof Versions,
    metadata?: valueof (Record<unknown> | null),
    requires?: valueof CommonQuery.Vocabulary.Requirements
  );
  /**
   * Put this next to `@query` to show what goes in. The type describes
   * `$$INPUT` and lets the compiler check your field references.
   *
   * @param source Input type, which can come from an existing library.
   */
  extern dec input(target: Model | ModelProperty | Scalar, source: unknown);

  /**
   * Say how to fill this field or produce the whole query result. You can
   * use a field reference, a literal, or an expression.
   *
   * @param expression Source property, literal, or template from `CommonQuery.Expr`.
   */
  extern dec value(target: Model | ModelProperty | Scalar, expression: unknown | valueof unknown);
}
