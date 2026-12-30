// Package value defines missing values during query evaluation.
package value

type missing struct{}

// Missing marks the absence of a value independently of JSON null.
var Missing = missing{}
