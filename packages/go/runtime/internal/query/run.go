package query

// Evaluate returns one decoded value or reports an absent result.
//
// The first expressions are constants, so the input is not read yet.
func Evaluate(document, _ any) (any, bool, error) {
	expression, err := prepareQuery(document)
	if err != nil {
		return nil, false, err
	}
	result, err := evaluate(expression, "$")
	return result, err == nil, err
}
