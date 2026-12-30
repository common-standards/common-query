from typing import Any

_SUPPORTED_FEATURES = {"computed-boolean-lists", "typed-comparisons"}


def prepare_query(query: Any) -> Any:
    """Check the document and return its expression."""
    if not isinstance(query, dict) or "query" not in query:
        raise TypeError("Expected a query object with commonQueryVersion and query.")
    if query.get("commonQueryVersion") != "0.1.0":
        raise ValueError("Unsupported CommonQuery version. Expected 0.1.0.")
    if "metadata" in query and not isinstance(query["metadata"], dict):
        raise TypeError("Query metadata must be an object.")
    requires = query.get("requires", {})
    if not isinstance(requires, dict):
        raise TypeError("Query requires must be an object.")

    features = requires.get("features", [])
    if not isinstance(features, list):
        raise TypeError("Required features must be an array.")
    for feature in features:
        if not isinstance(feature, str) or feature not in _SUPPORTED_FEATURES:
            raise ValueError(f"Unsupported required feature: {feature}.")

    if "transforms" in requires:
        raise ValueError("Registered transforms are not supported yet.")
    return query["query"]
