package handlers

import (
	"fmt"
	"slices"

	"github.com/common-standards/common-query/packages/go/runtime/internal/query/value"
)

type sortRow struct {
	item any
	keys []any
}

type criterion struct {
	expression any
	direction  int
	as         string
}

func criteria(parts map[string]any) ([]criterion, error) {
	by, exists := parts["by"]
	if !exists {
		return []criterion{{expression: map[string]any{"$get": "$$CURRENT"}, direction: 1}}, nil
	}
	entries, ok := by.([]any)
	if !ok || len(entries) == 0 {
		return nil, fmt.Errorf("$sort.by requires a nonempty array")
	}
	result := make([]criterion, len(entries))
	for i, entry := range entries {
		fields, _ := entry.(map[string]any)
		expr, ok := fields["value"]
		order, explicit := fields["order"]
		if !ok || explicit && order != "asc" && order != "desc" {
			return nil, fmt.Errorf("invalid $sort criterion")
		}
		as, typed := fields["as"]
		if typed && !value.IsInterpretation(as) {
			return nil, fmt.Errorf("invalid $sort criterion")
		}
		result[i] = criterion{expression: expr, direction: 1}
		if typed {
			result[i].as = as.(string)
		}
		if order == "desc" {
			result[i].direction = -1
		}
	}
	return result, nil
}

func evaluateSort(argument any, context Context) (any, error) {
	parts, _ := argument.(map[string]any)
	expr, ok := parts["items"]
	if _, legacy := parts["order"]; legacy || !ok {
		return nil, fmt.Errorf("invalid $sort arguments")
	}
	by, err := criteria(parts)
	if err != nil {
		return nil, err
	}
	items, err := context.Evaluate(expr, context.Scope, context.Location+".$sort.items")
	if err != nil || items == nil || items == value.Missing {
		return items, err
	}
	list, ok := items.([]any)
	if !ok {
		return nil, fmt.Errorf("$sort expects a list")
	}
	rows := make([]sortRow, len(list))
	samples := make([]any, len(by))
	for i, item := range list {
		keys := make([]any, len(by))
		for j, c := range by {
			path := fmt.Sprintf("%s.$sort.by[%d]", context.Location, j)
			key, err := context.EvaluateItem(c.expression, item, path, i)
			if err != nil {
				return nil, err
			}
			if key == nil || key == value.Missing {
				continue
			}
			if c.as != "" {
				interpreted, err := value.Interpret(key, c.as, path)
				if err != nil {
					return nil, err
				}
				keys[j] = interpreted
				continue
			}
			if samples[j] == nil {
				samples[j] = key
			}
			if _, ok := ordered(samples[j], key); !ok {
				return nil, fmt.Errorf("%s: expected consistent number or string keys", path)
			}
			keys[j] = key
		}
		rows[i] = sortRow{item, keys}
	}
	slices.SortStableFunc(rows, func(a, b sortRow) int {
		for j, c := range by {
			x, y := a.keys[j], b.keys[j]
			if x == nil && y == nil {
				continue
			}
			if x == nil {
				return 1
			}
			if y == nil {
				return -1
			}
			if diff := compareKeys(x, y); diff != 0 {
				return c.direction * diff
			}
		}
		return 0
	})
	result := make([]any, len(rows))
	for i, row := range rows {
		result[i] = row.item
	}
	return result, nil
}

func compareKeys(x, y any) int {
	if a, ok := x.(value.Interpreted); ok {
		return a.Compare(y.(value.Interpreted))
	}
	result, _ := ordered(x, y)
	return result
}
