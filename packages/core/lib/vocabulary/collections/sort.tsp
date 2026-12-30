using CommonQuery.Semantics;

namespace CommonQuery.Vocabulary;

/** Sort by one or more keys in priority order. Null and missing keys tie for last in either direction. Equal rows retain their original order. */
@expression(#{
  category: Category.collections,
  result: ResultShape.array,
  example: "evaluation/valid/array/array/sort-rows",
})
model Sort {
  $sort: SortArguments;
}

model SortArguments {
  /** The array to sort. */
  @evaluation(#{
    expected: OperandShape.list,
    scope: EvaluationScope.enclosing,
    strategy: EvaluationStrategy.once,
  })
  items: ListExpression;

  /** A nonempty list of criteria. Each value expression must produce a number or string for present, non-null keys. Each criterion has an optional order (asc or desc). The experimental as argument interprets its keys as decimal, date, or datetime, using the same rules as $is. Omit by to sort the items themselves in ascending order. */
  @evaluation(#{
    scope: EvaluationScope.item,
    strategy: EvaluationStrategy.perItem,
  })
  @minItems(1)
  by?: SortCriteria[];
}

union SortCriteria {
  SortCriterion,
  TypedSortCriterion<"decimal", NumericExpression>,
  TypedSortCriterion<"date", DateExpression>,
  TypedSortCriterion<"datetime", DateTimeExpression>,
}

model SortCriterion {
  value: SortKeyExpression;
  order?: "asc" | "desc";
}

model TypedSortCriterion<As, Value> {
  value: Value;
  order?: "asc" | "desc";

  /** Interpret every key as this type. Requires typed-comparisons. */
  @maturity(FeatureStatus.experimental)
  as: As;
}

union SortKeyExpression {
  NumberExpression,
  StringExpression,
  null,
  LiteralOf<null>,
}
