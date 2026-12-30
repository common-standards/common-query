import re
from datetime import date
from typing import Any

from .decimal import decimal

INTERPRETATIONS = ("decimal", "date", "datetime")

_DATE = re.compile(r"\d{4}-\d{2}-\d{2}", re.ASCII)
_DATETIME = re.compile(
    r"(\d{4}-\d{2}-\d{2})T([01]\d|2[0-3]):([0-5]\d):([0-5]\d)(?:\.(\d+))?"
    r"(?:Z|([+-])([01]\d|2[0-3]):([0-5]\d))",
    re.ASCII | re.IGNORECASE,
)


def interpret(value: Any, as_: str, location: str) -> Any:
    """Read a present value as a key that compares with others of its type."""
    if as_ == "decimal":
        return decimal(value, location)
    text = value if isinstance(value, str) else ""
    if as_ == "date":
        day = _day(text)
        if day is None:
            raise ValueError(f"{location}: expected a calendar date")
        return day
    match = _DATETIME.fullmatch(text)
    day = _day(match[1]) if match else None
    if match is None or day is None:
        raise ValueError(f"{location}: expected a datetime with an offset")
    hours, minutes, seconds = (int(match[i]) for i in (2, 3, 4))
    offset = (int(match[7] or 0) * 60 + int(match[8] or 0)) * 60
    if match[6] == "-":
        offset = -offset
    # Keep the fraction as text, because datetime stops at microseconds.
    return (
        day * 86400 + hours * 3600 + minutes * 60 + seconds - offset,
        (match[5] or "").rstrip("0"),
    )


def _day(text: str) -> int | None:
    if not _DATE.fullmatch(text):
        return None
    try:
        return date.fromisoformat(text).toordinal()
    except ValueError:
        return None
