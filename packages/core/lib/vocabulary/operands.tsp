namespace CommonQuery.Vocabulary;

/** The input, selected branch or registered transform determines the result. */
union DynamicExpression {
  Get,
  If,
  Lookup,
  Transform,
}

/** The payload is opaque data. Nested keywords are never evaluated. */
alias LiteralOf<Value> = { $literal: Value };

union BooleanExpression {
  boolean,
  LiteralOf<boolean>,
  And,
  Or,
  Not,
  Is,
  Exists,
  DynamicExpression,
}

/** Comparisons distinguish JSON numbers from numeric strings by default. */
union ComputedNumber {
  Count,
  Sum,
  Subtract,
  Multiply,
  Divide,
  Round,
  DynamicExpression,
}

union NumberExpression {
  numeric,
  LiteralOf<numeric>,
  ComputedNumber,
}

union IntegerExpression {
  int32,
  LiteralOf<int32>,
  ComputedNumber,
}

union StringExpression {
  string,
  LiteralOf<string>,
  DynamicExpression,
}

@pattern("^-?(?:[0-9]+(?:[.][0-9]+)?|[.][0-9]+)$")
scalar DecimalString extends string;

/** A calendar date without a time zone, such as 2026-12-18. */
@pattern("^[0-9]{4}-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12][0-9]|3[01])$")
scalar DateString extends string;

/** An RFC 3339 timestamp with an offset or Z, such as 2026-12-18T23:30:00-05:00. */
@pattern("^[0-9]{4}-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12][0-9]|3[01])[Tt](?:[01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9](?:[.][0-9]+)?(?:[Zz]|[+-](?:[01][0-9]|2[0-3]):[0-5][0-9])$")
scalar DateTimeString extends string;

/** Arithmetic also accepts decimal strings and propagates null. */
union NumericExpression {
  NumberExpression,
  DecimalString,
  null,
  LiteralOf<DecimalString | null>,
}

union ComputedList {
  Each,
  Filter,
  Sort,
  DynamicExpression,
}

/** An expression that produces a JSON object. */
union ObjectExpression {
  Structure,
  LiteralOf<Record<unknown>>,
  DynamicExpression,
}

union ListExpression {
  Expression[],
  LiteralOf<unknown[]>,
  ComputedList,
}

union BooleanListExpression {
  BooleanExpression[],
  LiteralOf<boolean[]>,
  ComputedList,
}

union NumericListExpression {
  NumericExpression[],
  LiteralOf<(numeric | DecimalString | null)[]>,
  ComputedList,
}

union NumericOrListExpression {
  NumericExpression,
  NumericListExpression,
}

/** Text interpreted as a calendar date. */
union DateExpression {
  DateString,
  null,
  LiteralOf<DateString | null>,
  DynamicExpression,
}

/** Text interpreted as an instant. */
union DateTimeExpression {
  DateTimeString,
  null,
  LiteralOf<DateTimeString | null>,
  DynamicExpression,
}

union DateListExpression {
  DateExpression[],
  LiteralOf<(DateString | null)[]>,
  ComputedList,
}

union DateTimeListExpression {
  DateTimeExpression[],
  LiteralOf<(DateTimeString | null)[]>,
  ComputedList,
}
