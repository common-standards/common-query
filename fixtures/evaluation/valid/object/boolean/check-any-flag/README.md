# Check whether any flag is set

[TypeSpec source](query.tsp)

Offer fulfillment when an order can be picked up or delivered.

## Input

```json
{
  "pickup": false,
  "delivery": true
}
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {
    "title": "Check whether any flag is set"
  },
  "query": {
    "$or": [
      {
        "$get": "pickup"
      },
      {
        "$get": "delivery"
      }
    ]
  }
}
```

## Output

```json
true
```
