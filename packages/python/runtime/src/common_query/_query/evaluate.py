from typing import Any


def evaluate(expression: Any, location: str) -> Any:
    """Evaluate an expression. A string, number, boolean, or null is a constant."""
    if isinstance(expression, (list, dict)):
        raise TypeError(f"{location}: unsupported expression")
    return expression
