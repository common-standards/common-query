from .context import KeywordHandler
from .exists import evaluate_exists
from .get import evaluate_get
from .is_ import evaluate_is
from .literal import evaluate_literal

HANDLERS: dict[str, KeywordHandler] = {
    "$literal": evaluate_literal,
    "$exists": evaluate_exists,
    "$get": evaluate_get,
    "$is": evaluate_is,
}
