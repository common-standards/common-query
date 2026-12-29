using CommonQuery.Semantics;

namespace CommonQuery.Vocabulary;

/** Check whether any entry in a list is true. Missing entries count as false. An empty list returns false. */
@expression(#{
  category: Category.logic,
  result: ResultShape.boolean,
  example: "evaluation/valid/object/boolean/check-any-flag",
})
model Or {
  /** An expression producing an array of booleans. */
  @evaluation(#{
    expected: OperandShape.booleanList,
    scope: EvaluationScope.enclosing,
    strategy: EvaluationStrategy.once,
  })
  $or: BooleanListExpression;
}
