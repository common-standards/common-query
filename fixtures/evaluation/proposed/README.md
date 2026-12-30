# Proposed evaluation cases

These cases describe expected behavior for capabilities still under design.

- [Calculate dependent invoice fields](calculate-dependent-fields/README.md) (object → object)
  Calculate a subtotal, total, and balance in dependency order.
- [Reject a cycle between output fields](cyclic-output-fields.json)
  Report a cycle when the total depends on the subtotal and the subtotal depends on the total.
