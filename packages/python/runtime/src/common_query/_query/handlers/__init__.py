from .context import KeywordHandler
from .get import evaluate_get
from .literal import evaluate_literal

HANDLERS: dict[str, KeywordHandler] = {
    "$literal": evaluate_literal,
    "$get": evaluate_get,
}
