# Check whether every flag is set

[TypeSpec source](query.tsp)

Ship an order only when it is both paid and packed.

## Input

```json
{
  "paid": true,
  "packed": false
}
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {
    "title": "Check whether every flag is set"
  },
  "query": {
    "$and": [
      {
        "$get": "paid"
      },
      {
        "$get": "packed"
      }
    ]
  }
}
```

## Output

```json
false
```
