from .context import KeywordHandler
from .exists import evaluate_exists
from .get import evaluate_get
from .is_ import evaluate_is
from .literal import evaluate_literal
from .logic import evaluate_and, evaluate_not, evaluate_or

HANDLERS: dict[str, KeywordHandler] = {
    "$literal": evaluate_literal,
    "$exists": evaluate_exists,
    "$get": evaluate_get,
    "$and": evaluate_and,
    "$is": evaluate_is,
    "$not": evaluate_not,
    "$or": evaluate_or,
}
