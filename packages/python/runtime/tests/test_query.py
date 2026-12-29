import json
from pathlib import Path

import pytest

from common_query import EvaluationResult, evaluate_query

QUERY_ROOT = Path(__file__).resolve().parents[4] / "fixtures" / "evaluation" / "valid"
QUERY_CASES = sorted(QUERY_ROOT.glob("*/*/*/query.json"))


def test_has_shared_query_fixtures():
    assert QUERY_CASES


@pytest.mark.parametrize(
    "path",
    QUERY_CASES,
    ids=lambda path: path.parent.relative_to(QUERY_ROOT).as_posix(),
)
def test_shared_query(path):
    saved, source, expected = (
        json.loads(path.with_name(f"{role}.json").read_text(encoding="utf-8"))
        for role in ("query", "input", "output")
    )
    assert evaluate_query(saved, source) == EvaluationResult(True, expected)


@pytest.mark.parametrize(
    "path",
    sorted((QUERY_ROOT.parent / "invalid").glob("*.json")),
    ids=lambda path: path.stem,
)
def test_invalid_evaluation(path):
    fixture = json.loads(path.read_text(encoding="utf-8"))
    with pytest.raises((TypeError, ValueError)) as error:
        evaluate_query(fixture["query"], fixture["input"])
    assert fixture["error"] in str(error.value).lower()
