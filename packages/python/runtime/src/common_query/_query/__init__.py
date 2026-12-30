from dataclasses import dataclass
from typing import Any

from .evaluate import evaluate
from .prepare import prepare_query


@dataclass(frozen=True)
class EvaluationResult:
    """A decoded value or an absent result. A present value may be None."""

    present: bool
    value: Any = None


def evaluate_query(query: Any, input_data: Any) -> EvaluationResult:
    """Evaluate one decoded query against a decoded input value."""
    return EvaluationResult(True, evaluate(prepare_query(query), "$"))
