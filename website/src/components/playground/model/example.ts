const INPUT = {
  warehouse: "east",
  reorderAt: 10,
  suppliers: { ACM: "Acme Parts", NOR: "Northwind" },
  stock: [
    {
      sku: "A123",
      name: "Adapter",
      supplier: "ACM",
      quantity: 4,
      unitCost: 12.5,
    },
    {
      sku: "B456",
      name: "Bracket",
      supplier: "NOR",
      quantity: 12,
      unitCost: 3.2,
    },
    { sku: "C789", name: "Cable", supplier: "ACM", quantity: 2, unitCost: 8 },
    { sku: "D012", name: "Dock", supplier: "NOR", quantity: 7, unitCost: 64 },
    {
      sku: "E345",
      name: "Enclosure",
      supplier: "ZEN",
      quantity: 0,
      unitCost: 21,
    },
    { sku: "F678", name: "Fan", supplier: "ACM", quantity: 15, unitCost: 9 },
  ],
};
const get = (p: string) => ({ $get: p });
const LOW = {
  $filter: {
    items: get("stock"),
    where: {
      $is: {
        left: get("quantity"),
        operator: "lt",
        right: get("$$INPUT.reorderAt"),
      },
    },
  },
};
const SHORT = {
  $subtract: { value: get("$$INPUT.reorderAt"), minus: get("quantity") },
};
const START = {
  warehouse: get("warehouse"),
  lines: {
    $each: {
      items: { $sort: { items: LOW, by: [{ value: get("quantity") }] } },
      return: {
        sku: get("sku"),
        product: get("name"),
        supplier: {
          $lookup: {
            value: get("supplier"),
            in: get("$$INPUT.suppliers"),
            else: "Unknown",
          },
        },
        order: SHORT,
        cost: { $multiply: [get("unitCost"), SHORT] },
      },
    },
  },
  totalCost: {
    $sum: {
      $each: { items: LOW, return: { $multiply: [get("unitCost"), SHORT] } },
    },
  },
};

export const reorderExample = {
  id: "reorder-list",
  title: "Reorder list",
  hint: "Select a field to trace its value. Type / after an expression to add an operation.",
  input: INPUT,
  query: {
    commonQueryVersion: "0.1.0",
    metadata: { title: "Reorder list" },
    query: START,
  },
};
