import re
from decimal import Decimal
from fractions import Fraction
from typing import Any

_DECIMAL = re.compile(r"[+-]?\d+(?:\.\d+)?(?:[eE]([+-]?\d+))?", re.ASCII)


def decimal(value: Any, location: str) -> Fraction:
    text = str(value) if type(value) in (float, int, str) else ""
    match = _DECIMAL.fullmatch(text)
    if match is None or abs(int(match[1] or 0)) > 308:
        raise ValueError(f"{location}: expected a decimal number")
    return Fraction(Decimal(text))
