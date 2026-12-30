import "@common-query/core";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  model Document {
    paid: boolean;
    packed: boolean;
  }
}

namespace Output {
  @query(Versions.v0_1_0, #{ title: "Check whether every flag is set" })
  @input(Input.Document)
  @value(And<[Input.Document.paid, Input.Document.packed]>)
  scalar Result extends boolean;
}
