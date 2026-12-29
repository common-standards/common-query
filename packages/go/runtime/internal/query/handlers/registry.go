package handlers

// Context provides the scope and operations available to each handler.
type Context struct {
	Root     any
	Scope    any
	Location string
	Evaluate func(expression, scope any, location string) (any, error)
}

// Handler evaluates the argument of one query keyword.
type Handler func(argument any, context Context) (any, error)

var keywordHandlers = map[string]Handler{
	"$literal": evaluateLiteral,
	"$exists":  evaluateExists,
	"$get":     evaluateGet,
	"$if":      evaluateIf,
	"$and":     evaluateAnd,
	"$is":      evaluateIs,
	"$lookup":  evaluateLookup,
	"$not":     evaluateNot,
	"$or":      evaluateOr,
}

// Lookup finds the handler registered for a query keyword.
func Lookup(word string) (Handler, bool) {
	handler, ok := keywordHandlers[word]
	return handler, ok
}
