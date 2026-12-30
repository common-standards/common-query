export const PAINT = {
  item: [
    "var(--sl-color-accent-low)",
    "var(--sl-color-accent-high)",
    "var(--sl-color-accent-high)",
  ],
  input: [
    "var(--sl-color-orange-low)",
    "var(--sl-color-orange-high)",
    "var(--sl-color-orange)",
  ],
  value: [
    "var(--sl-color-bg)",
    "var(--sl-color-white)",
    "var(--sl-color-gray-4)",
  ],
  op: ["transparent", "var(--sl-color-gray-2)", "transparent"],
};
export const OPS: Record<string, [string, string]> = {
  eq: ["=", "is"],
  lt: ["<", "is below"],
  lte: ["<=", "is at most"],
  gt: [">", "is above"],
  gte: [">=", "is at least"],
  in: ["in", "is one of"],
  like: ["like", "matches a pattern"],
};
/* name: [word, argument keys, how many are required, what each one is] */
export const FORMS: Record<
  string,
  [string] | [string, string[], number, string[]]
> = {
  Is: [
    "$is",
    ["left", "operator", "right", "as"],
    3,
    ["a value", "a comparison", "a value to compare with"],
  ],
  If: [
    "$if",
    ["condition", "then", "else"],
    2,
    ["a condition", "a value", "a value"],
  ],
  Lookup: [
    "$lookup",
    ["value", "in", "else"],
    2,
    ["a key", "a table", "a fallback"],
  ],
  Each: ["$each", ["items", "return"], 1, ["a list", "a value for each item"]],
  Filter: ["$filter", ["items", "where"], 2, ["a list", "a condition"]],
  Sort: [
    "$sort",
    ["items", "by", "order"],
    1,
    ["a list", "a value to sort by", '"asc" or "desc"'],
  ],
  Subtract: ["$subtract", ["value", "minus"], 2, ["a number", "a number"]],
  Divide: ["$divide", ["value", "by"], 2, ["a number", "a number"]],
  Round: ["$round", ["value", "places"], 1, ["a number", "a number of places"]],
  Transform: [
    "$transform",
    ["name", "value", "params"],
    2,
    ["a name", "a value", "settings"],
  ],
  Exists: ["$exists"],
  Not: ["$not"],
  And: ["$and"],
  Or: ["$or"],
  Count: ["$count"],
  Sum: ["$sum"],
  Multiply: ["$multiply"],
};
export const NAME_OF = Object.fromEntries(
  Object.entries(FORMS).map(([n, [w]]) => [w, n]),
);
export const SCOPED_ARG: Record<string, number> = {
  Filter: 1,
  Sort: 1,
  Each: 1,
};
export const MAKE: Record<string, [string, string]> = {
  Filter: ["Filter<|, Is<, , >>", "keep the items that match"],
  Sort: ["Sort<|, >", "order a list"],
  Each: ["Each<|, >", "take one value from each item"],
  Count: ["Count<|>", "how many items"],
  Sum: ["Sum<|>", "add up a list"],
  Lookup: ["Lookup<|, , >", "find a key in a table, with a fallback"],
  If: ["If<Is<|, , >, , >", "choose between two values"],
  Is: ["Is<|, , >", "compare two values"],
  Exists: ["Exists<|>", "whether there is a value"],
  And: ["And<[|, ]>", "every condition holds"],
  Or: ["Or<[|, ]>", "any condition holds"],
  Not: ["Not<|>", "the opposite"],
  Multiply: ["Multiply<[|, ]>", "multiply numbers"],
  Subtract: ["Subtract<|, >", "take one number from another"],
  Divide: ["Divide<|, >", "divide two numbers"],
  Round: ["Round<|, >", "round a number"],
};
