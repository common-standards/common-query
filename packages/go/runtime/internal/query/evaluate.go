package query

import "fmt"

// evaluate returns a constant. Strings, numbers, booleans, and null evaluate to themselves.
func evaluate(expression any, location string) (any, error) {
	switch expression.(type) {
	case []any, map[string]any:
		return nil, fmt.Errorf("%s: unsupported expression", location)
	}
	return expression, nil
}
