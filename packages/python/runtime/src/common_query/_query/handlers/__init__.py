from .context import KeywordHandler
from .literal import evaluate_literal

HANDLERS: dict[str, KeywordHandler] = {
    "$literal": evaluate_literal,
}
