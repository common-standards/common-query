package query

import (
	"github.com/common-standards/common-query/packages/go/runtime/internal/query/value"
)

// Evaluate returns one decoded value or reports an absent result.
func Evaluate(document, input any) (any, bool, error) {
	expression, err := prepareQuery(document)
	if err != nil {
		return nil, false, err
	}
	engine := evaluator{root: input}
	result, err := engine.evaluate(expression, input, "$")
	if err != nil || result == value.Missing {
		return nil, false, err
	}
	return value.NormalizeJSON(result), true, nil
}
