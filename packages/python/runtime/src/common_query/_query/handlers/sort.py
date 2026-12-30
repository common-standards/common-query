from math import isfinite
from typing import Any

from ..blank import MISSING
from ..interpret import INTERPRETATIONS, interpret
from .context import EvaluationContext


def evaluate_sort(argument: Any, context: EvaluationContext) -> Any:
    if not isinstance(argument, dict) or "items" not in argument or "order" in argument:
        raise TypeError("Invalid $sort arguments")
    criteria = argument.get("by", [{"value": {"$get": "$$CURRENT"}}])
    if not isinstance(criteria, list) or not criteria:
        raise TypeError("$sort.by requires a nonempty array")
    items = context.evaluate(
        argument["items"], context.scope, context.location + ".$sort.items"
    )
    if items is None or items is MISSING:
        return items
    if not isinstance(items, list):
        raise TypeError("$sort expects a list")
    # Stable passes from least to most significant preserve the original indices.
    rows = list(enumerate(items))
    for entry in reversed(criteria):
        if (
            not isinstance(entry, dict)
            or "value" not in entry
            or entry.get("order", "asc") not in ("asc", "desc")
            or ("as" in entry and entry["as"] not in INTERPRETATIONS)
        ):
            raise TypeError("Invalid $sort criterion")
        present = []
        missing = []
        for i, item in rows:
            path = f"{context.location}.$sort.by[{i}]"
            key = context.evaluate(entry["value"], item, path, i)
            if key is None or key is MISSING:
                missing.append((i, item))
            elif "as" in entry:
                present.append((interpret(key, entry["as"], path), (i, item)))
            elif isinstance(key, str) or (type(key) in (float, int) and isfinite(key)):
                present.append((key, (i, item)))
            else:
                raise TypeError("Expected a number or string")
        present.sort(key=lambda row: row[0], reverse=entry.get("order") == "desc")
        rows = [row for _, row in present] + missing
    return [item for _, item in rows]
