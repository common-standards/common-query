import {
  getNamespaceFullName,
  isArrayModelType,
  type Program,
  type StdTypeName,
  type Type,
} from "@typespec/compiler";
import { $ } from "@typespec/compiler/typekit";
import type { CompiledExpression } from "./expression.js";
import { knownType, listItems } from "./expression-collections.js";

interface Interpretation {
  /** TypeSpec types that can contain the value, in addition to text. */
  accepts: StdTypeName[];
  operands: string;
  text: string;
  valid(text: string): boolean;
}

const interpretations: Record<string, Interpretation> = {
  decimal: {
    accepts: ["numeric"],
    operands: "Decimal comparisons need numeric or string operands.",
    text: "Decimal comparison requires a valid decimal string.",
    valid: (text) => isDecimal(text),
  },
  date: {
    accepts: ["plainDate"],
    operands: "Date comparisons need plainDate or string operands.",
    text: "Date comparison requires a calendar date such as 2026-12-18.",
    valid: isDate,
  },
  datetime: {
    accepts: ["utcDateTime", "offsetDateTime"],
    operands:
      "Datetime comparisons need utcDateTime, offsetDateTime, or string operands.",
    text: "Datetime comparison requires a timestamp with an offset or Z.",
    valid: (text) =>
      /^.{10}T([01]\d|2[0-3])(:[0-5]\d){2}(\.\d+)?(Z|[+-]([01]\d|2[0-3]):[0-5]\d)$/i.test(
        text,
      ) && isDate(text.slice(0, 10)),
  },
};

function isDecimal(text: string) {
  return /^-?(?:\d+(?:\.\d+)?|\.\d+)$/.test(text);
}

function isDate(text: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text) || text.startsWith("0000"))
    return false;
  const date = new Date(text + "T00:00:00Z");
  // An impossible day either fails to parse or rolls into the next month.
  return !Number.isNaN(+date) && date.toISOString().startsWith(text);
}

/** Report operands that are known not to match the selected interpretation. */
export function checkInterpretation(
  program: Program,
  as: unknown,
  operand: CompiledExpression,
  list = false,
) {
  const rule =
    typeof as === "string" && Object.hasOwn(interpretations, as)
      ? interpretations[as]
      : undefined;
  if (!rule)
    throw new Error("Interpretation must be decimal, date, or datetime.");

  const accepted = ["string" as const, ...rule.accepts].map((name) =>
    program.checker.getStdType(name),
  );
  const checkType = (type: Type | undefined): void => {
    if (!type) return;
    if (type.kind === "Intrinsic" && ["unknown", "null"].includes(type.name))
      return;
    if (type.kind === "Union") {
      for (const variant of type.variants.values()) checkType(variant.type);
      return;
    }
    if (!accepted.some((to) => $(program).type.isAssignableTo(type, to)))
      throw new Error(rule.operands);
  };
  if (list) listItems(program, operand, "Is").forEach(checkType);
  else checkType(knownType(program, operand));

  const { json } = operand;
  const value =
    json && typeof json === "object" && "$literal" in json
      ? json.$literal
      : json;
  for (const item of list && Array.isArray(value) ? value : [value])
    if (typeof item === "string" && !rule.valid(item))
      throw new Error(rule.text);
}

/**
 * Compare DecimalString fields as decimals unless the author selects a type.
 * A comparison with only null or "" stays untyped, so it can test for a blank.
 */
export function interpretationOf(
  program: Program,
  as: unknown,
  operands: CompiledExpression[],
  operator?: unknown,
) {
  const [left, right] = operands;
  const money =
    holdsDecimalText(program, typesOf(program, left)) ||
    (!!right &&
      holdsDecimalText(program, typesOf(program, right, operator === "in")));
  if (!money || operator === "like") return as;
  if (as !== undefined) {
    if (as !== "decimal")
      throw new Error(
        "DecimalString values compare as decimal. Remove the interpretation or use As.decimal.",
      );
    return as;
  }
  const blankTest =
    (operator === "eq" || operator === "in") && operands.some(isBlank);
  return blankTest ? undefined : "decimal";
}

function isBlank({ json }: CompiledExpression) {
  const items = Array.isArray(json) ? json : [json];
  return items.every((item) => item === null || item === "");
}

/** List the possible types of a value, or of the items in a list. */
function typesOf(
  program: Program,
  value: CompiledExpression,
  items = false,
): readonly Type[] {
  if (!items) {
    const type = knownType(program, value);
    return type ? [type] : [];
  }
  if (value.itemTypes) return value.itemTypes;
  const { type } = value;
  if (type?.kind === "Tuple") return type.values;
  return type?.kind === "Model" && isArrayModelType(program, type)
    ? [type.indexer.value]
    : [];
}

/** Whether every type is a decimal, and at least one is a DecimalString. */
function holdsDecimalText(program: Program, types: readonly Type[]) {
  const variants = types
    .flatMap((type) =>
      type.kind === "Union"
        ? Array.from(type.variants.values(), (variant) => variant.type)
        : [type],
    )
    .filter((type) => !(type.kind === "Intrinsic" && type.name === "null"));
  const numeric = program.checker.getStdType("numeric");
  return (
    variants.some(isDecimalString) &&
    variants.every(
      (type) =>
        isDecimalString(type) ||
        (type.kind === "String" && isDecimal(type.value)) ||
        $(program).type.isAssignableTo(type, numeric),
    )
  );
}

function isDecimalString(type: Type) {
  let scalar = type.kind === "Scalar" ? type : undefined;
  while (scalar) {
    if (
      scalar.name === "DecimalString" &&
      scalar.namespace &&
      getNamespaceFullName(scalar.namespace) === "CommonQuery"
    )
      return true;
    scalar = scalar.baseScalar;
  }
  return false;
}
