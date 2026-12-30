using CommonQuery.Semantics;

namespace CommonQuery.Vocabulary;

alias Ordering = "lt" | "lte" | "gt" | "gte";
alias Interpretation = "decimal" | "date" | "datetime";
alias Comparison = "eq" | Ordering | "in" | "like";

/** Test equality, ordering, array membership or a text pattern. Use like for case-sensitive matching across the whole string. % matches any sequence and _ matches one Unicode character. */
@expression(#{
  category: Category.logic,
  result: ResultShape.boolean,
  example: "evaluation/valid/object/boolean/check-reorder-threshold",
})
model Is {
  $is: IsArguments;
}

union IsArguments {
  ComparisonCase<"eq", Expression>,
  ComparisonCase<"in", Expression, ListExpression>,
  ComparisonCase<"like", StringExpression>,
  ComparisonCase<Ordering, NumberExpression>,
  ComparisonCase<Ordering, StringExpression>,
  TypedComparisonCase<"decimal", "eq" | Ordering, NumericExpression>,
  TypedComparisonCase<
    "decimal",
    "in",
    NumericExpression,
    NumericListExpression
  >,
  TypedComparisonCase<"date", "eq" | Ordering, DateExpression>,
  TypedComparisonCase<"date", "in", DateExpression, DateListExpression>,
  TypedComparisonCase<"datetime", "eq" | Ordering, DateTimeExpression>,
  TypedComparisonCase<
    "datetime",
    "in",
    DateTimeExpression,
    DateTimeListExpression
  >,
}

model ComparisonCase<Operator, Left, Right = Left> {
  /** Any value for eq or in. Use text for like and two numbers or two strings for ordering. */
  @evaluation(#{
    expected: OperandShape.operatorDependent,
    scope: EvaluationScope.enclosing,
    strategy: EvaluationStrategy.once,
  })
  left: Left;

  /** Use eq, lt, lte, gt, gte, in or like. Patterns match the whole string with % and _ wildcards. */
  @evaluation(#{
    scope: EvaluationScope.enclosing,
    strategy: EvaluationStrategy.literal,
  })
  operator: Operator;

  /** Use a list for in, a text pattern for like, or any value for eq. Ordering requires the same type on both sides. */
  @evaluation(#{
    expected: OperandShape.operatorDependent,
    scope: EvaluationScope.enclosing,
    strategy: EvaluationStrategy.once,
  })
  right: Right;
}

model TypedComparisonCase<As, Operator, Left, Right = Left> {
  /** The value to interpret and compare. */
  @evaluation(#{
    expected: OperandShape.operatorDependent,
    scope: EvaluationScope.enclosing,
    strategy: EvaluationStrategy.once,
  })
  left: Left;

  @evaluation(#{
    scope: EvaluationScope.enclosing,
    strategy: EvaluationStrategy.literal,
  })
  operator: Operator;

  @evaluation(#{
    expected: OperandShape.operatorDependent,
    scope: EvaluationScope.enclosing,
    strategy: EvaluationStrategy.once,
  })
  right: Right;

  /** Interpret both operands as exact decimals, as calendar dates such as 2026-12-18, or as datetimes with an offset or Z. A present value that can't be interpreted is an error. Requires typed-comparisons. */
  @evaluation(#{
    scope: EvaluationScope.enclosing,
    strategy: EvaluationStrategy.literal,
  })
  @maturity(FeatureStatus.experimental)
  as: As;
}
