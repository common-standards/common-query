import "@common-query/core";

using CommonQuery;
using CommonQuery.Expr;

namespace Input {
  model Document {
    due: plainDate;
    submitted: offsetDateTime;
    updated: string;
    approved?: plainDate;
  }
}

namespace Output {
  @query(Versions.v0_1_0, #{ title: "Compare dates and datetimes" })
  @input(Input.Document)
  model Result {
    @value(Is<Input.Document.due, Op.lt, "2026-12-19", As.date>)
    dueBeforeCutoff: boolean;

    @value(Is<Input.Document.due, Op.in, ["2026-12-18", "2026-12-31"], As.date>)
    dueOnDeadline: boolean;

    @value(
      Is<Input.Document.submitted, Op.eq, "2026-12-19T04:30:00Z", As.datetime>
    )
    sameInstant: boolean;

    @value(
      Is<Input.Document.updated, Op.gt, Input.Document.submitted, As.datetime>
    )
    updatedLater: boolean;

    @value(Is<Input.Document.approved, Op.lte, "2026-12-31", As.date>)
    approvedThisYear: boolean;

    @value(Is<
      Input.Document.submitted,
      Op.eq,
      "2026-12-19t04:30:00z",
      As.datetime
    >)
    lowercase: boolean;
  }
}
