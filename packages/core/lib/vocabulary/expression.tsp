namespace CommonQuery.Vocabulary;

/** A CommonQuery expression in its serialized representation. */
union Expression {
  string,
  numeric,
  boolean,
  null,
}
