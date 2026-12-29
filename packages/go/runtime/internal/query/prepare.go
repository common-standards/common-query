package query

import (
	"errors"
	"fmt"
)

// prepareQuery checks the document and returns its expression.
func prepareQuery(document any) (any, error) {
	query, _ := document.(map[string]any)
	expression, ok := query["query"]
	if !ok {
		return nil, errors.New("expected a query object with commonQueryVersion and query")
	}
	commonQueryVersion, _ := query["commonQueryVersion"].(string)
	if commonQueryVersion != "0.1.0" {
		return nil, errors.New("unsupported CommonQuery version: expected 0.1.0")
	}
	if metadata, exists := query["metadata"]; exists {
		if _, ok := metadata.(map[string]any); !ok {
			return nil, errors.New("query metadata must be an object")
		}
	}
	requirements, err := readOptionalObject(query, "requires")
	if err != nil {
		return nil, err
	}
	if declared, exists := requirements["features"]; exists {
		features, ok := declared.([]any)
		if !ok {
			return nil, errors.New("required features must be an array")
		}
		for _, feature := range features {
			switch feature {
			case "computed-boolean-lists", "typed-comparisons":
			default:
				return nil, fmt.Errorf("unsupported required feature: %v", feature)
			}
		}
	}
	if _, exists := requirements["transforms"]; exists {
		return nil, errors.New("registered transforms are not supported yet")
	}
	return expression, nil
}

func readOptionalObject(parent map[string]any, key string) (map[string]any, error) {
	value, exists := parent[key]
	if !exists {
		return nil, nil
	}
	object, ok := value.(map[string]any)
	if !ok {
		return nil, fmt.Errorf("%s must be an object", key)
	}
	return object, nil
}
