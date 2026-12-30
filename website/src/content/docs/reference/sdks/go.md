---
title: Go SDK
description: Public functions and interfaces in the CommonQuery Go runtime module.
---

## Evaluation

```go
func EvaluateQuery(document, input any, options ...EvaluateOptions) (result any, present bool, err error)

type EvaluateOptions struct {
	Transforms map[string]Transform
}

// Signature of the callback aliased by Transform.
type Transform func(input any, params map[string]any) (any, error)
```

`EvaluateQuery` takes a decoded document and input. It accepts at most one `EvaluateOptions` value. Supply callbacks in `Transforms` keyed by the names declared in `requires.transforms`. The runtime validates a transform's inputs and parameters before invoking it and propagates callback errors.

Check `err` first, then `present`. An explicit JSON null returns `nil` with `present == true`.

## Formats

```go
func ParseData(source []byte) (any, error)
func ParseDataWith(source []byte, format DataParser) (any, error)
func SerializeData(value any) ([]byte, error)
func SerializeDataWith(value any, format DataSerializer) ([]byte, error)

type DataParser interface {
	Parse(source []byte) (any, error)
}

type DataSerializer interface {
	Serialize(value any) ([]byte, error)
}

type Format interface {
	DataParser
	DataSerializer
}

type JSONFormat struct{}
```

`ParseData` and `SerializeData` use the built-in `JSONFormat`, which implements both `Parse` and `Serialize`. Use the `With` functions to supply your own parser or serializer.

[Run a query](/guides/run-a-query/) · [Go catalog entry](/catalog/runtimes/go/)
