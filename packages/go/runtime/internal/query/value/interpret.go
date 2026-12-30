package value

import (
	"cmp"
	"fmt"
	"math/big"
	"regexp"
	"strings"
	"time"
)

var datetimePattern = regexp.MustCompile(`(?i)^(\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d)(?:\.(\d+))?(Z|[+-](?:[01]\d|2[0-3]):[0-5]\d)$`)

// Interpreted is a decimal, or a point in time. Dates use midnight UTC.
type Interpreted struct {
	decimal  *big.Rat
	seconds  int64
	fraction string
}

// IsInterpretation reports whether as names a supported type.
func IsInterpretation(as any) bool {
	return as == "decimal" || as == "date" || as == "datetime"
}

// Interpret reads a present value as the type named by as.
func Interpret(input any, as, location string) (Interpreted, error) {
	if as == "decimal" {
		result, err := Decimal(input, location)
		return Interpreted{decimal: result}, err
	}
	text, _ := input.(string)
	if as == "date" {
		day, err := time.Parse(time.DateOnly, text)
		if err != nil || day.Year() == 0 {
			return Interpreted{}, fmt.Errorf("%s: expected a calendar date", location)
		}
		return Interpreted{seconds: day.Unix()}, nil
	}
	if match := datetimePattern.FindStringSubmatch(text); match != nil {
		// Keep the fraction as text, because time stops at nanoseconds.
		instant, err := time.Parse(time.RFC3339, strings.ToUpper(match[1]+match[3]))
		if err == nil && !strings.HasPrefix(text, "0000") {
			return Interpreted{
				seconds:  instant.Unix(),
				fraction: strings.TrimRight(match[2], "0"),
			}, nil
		}
	}
	return Interpreted{}, fmt.Errorf("%s: expected a datetime with an offset", location)
}

// Compare orders two values that were read with the same interpretation.
func (a Interpreted) Compare(b Interpreted) int {
	if a.decimal != nil && b.decimal != nil {
		return a.decimal.Cmp(b.decimal)
	}
	return cmp.Or(
		cmp.Compare(a.seconds, b.seconds),
		cmp.Compare(a.fraction, b.fraction),
	)
}
