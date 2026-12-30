import "@common-query/core";

using CommonQuery;
using CommonQuery.Expr;

model Payment {
  id: string;
  amount: string;
  due?: plainDate;
  paid: string | null;
}

@query(Versions.v0_1_0, #{ title: "Sort by decimals, dates, and datetimes" })
@input(Payment[])
model Result {
  @value(
    Each<
      Sort<
        $$INPUT<Payment[]>,
        [By<Payment.amount, As = As.decimal>]
      >,
      Payment.id
    >
  )
  byAmount: string[];

  @value(
    Each<
      Sort<$$INPUT<Payment[]>, [By<Payment.due, "desc", As.date>]>,
      Payment.id
    >
  )
  latestDue: string[];

  @value(
    Each<
      Sort<$$INPUT<Payment[]>, [By<Payment.paid, "asc", As.datetime>]>,
      Payment.id
    >
  )
  firstPaid: string[];

  @value(Each<Sort<$$INPUT<Payment[]>, [By<Payment.amount>]>, Payment.id>)
  asText: string[];
}
