from collections.abc import Callable
from dataclasses import dataclass
from typing import Any


@dataclass(frozen=True)
class EvaluationContext:
    scope: Any
    root: Any
    location: str
    evaluate: Callable[..., Any]


KeywordHandler = Callable[[Any, EvaluationContext], Any]
