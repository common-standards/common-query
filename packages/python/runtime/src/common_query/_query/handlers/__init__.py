from .context import KeywordHandler
from .exists import evaluate_exists
from .get import evaluate_get
from .if_ import evaluate_if
from .is_ import evaluate_is
from .literal import evaluate_literal
from .logic import evaluate_and, evaluate_not, evaluate_or
from .lookup import evaluate_lookup
from .transform import evaluate_transform

HANDLERS: dict[str, KeywordHandler] = {
    "$literal": evaluate_literal,
    "$exists": evaluate_exists,
    "$get": evaluate_get,
    "$if": evaluate_if,
    "$and": evaluate_and,
    "$is": evaluate_is,
    "$lookup": evaluate_lookup,
    "$not": evaluate_not,
    "$or": evaluate_or,
    "$transform": evaluate_transform,
}
