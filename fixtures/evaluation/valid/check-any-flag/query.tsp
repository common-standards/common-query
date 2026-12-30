import "@common-query/core";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  model Document {
    pickup: boolean;
    delivery: boolean;
  }
}

namespace Output {
  @query(Versions.v0_1_0, #{ title: "Check whether any flag is set" })
  @input(Input.Document)
  @value(Or<[Input.Document.pickup, Input.Document.delivery]>)
  scalar Result extends boolean;
}
