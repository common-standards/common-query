import "@common-query/core";

using CommonQuery;

namespace Output {
  @query(Versions.v0_1_0, #{ title: "Return a constant" })
  @input(null)
  @value("In stock")
  scalar Result extends string;
}
