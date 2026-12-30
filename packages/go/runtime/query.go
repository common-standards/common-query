package commonquery

import "github.com/common-standards/common-query/packages/go/runtime/internal/query"

// EvaluateQuery evaluates a decoded query against any decoded JSON input.
// The second result distinguishes absence from a present JSON null.
func EvaluateQuery(document, input any) (result any, present bool, err error) {
	return query.Evaluate(document, input)
}
