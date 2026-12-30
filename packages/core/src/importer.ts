import { Ajv2020 } from "ajv/dist/2020.js";
import { printIdentifier } from "@typespec/compiler";
import schema from "./schema/Query.json" with { type: "json" };
import { unary, named } from "./expression-operators.js";
import { pathStep } from "./expression-path.js";

const validator = new Ajv2020().addKeyword("x-metadata");
const validate = validator.compile(schema);

type Fields = Record<string, unknown>;
function object(value: unknown): value is Fields {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

function identifier(name: string) {
  if (
    !name ||
    /[\r\n\t]/.test(name) ||
    name.normalize() !== name ||
    name === "__proto__"
  )
    throw new Error("Unsupported TypeSpec field name " + JSON.stringify(name));
  return printIdentifier(name);
}

function value(data: unknown): string {
  if (Array.isArray(data)) return "#[" + data.map(value).join(", ") + "]";
  if (object(data))
    return (
      "#{" +
      Object.entries(data)
        .map(([name, item]) => identifier(name) + ": " + value(item))
        .join(", ") +
      "}"
    );
  if (typeof data === "string") {
    if (
      Array.from(data).some(
        (c) => c.charCodeAt(0) < 32 && !"\t\r\n".includes(c),
      )
    )
      throw new Error("Unsupported control character in TypeSpec string");
    return JSON.stringify(data).replaceAll("${", "\\${");
  }
  if (
    typeof data === "number" &&
    (!Number.isFinite(data) ||
      (Number.isInteger(data) && !Number.isSafeInteger(data)))
  )
    throw new Error("Use a string for numbers outside the safe range");
  return JSON.stringify(data);
}

const operators = new Map<string, [string, string[]]>([
  ...Array.from(
    named,
    ([name, [key, , keys]]): [string, [string, string[]]] => [
      key,
      [name, keys],
    ],
  ),
  ["$if", ["If", ["condition", "then", "else"]]],
  ["$each", ["Each", ["items", "return"]]],
  ["$filter", ["Filter", ["items", "where"]]],
]);

// Bind direct projections and explicit root lookups. Other operands may
// belong to an item or an unselected branch with a different shape.
function expression(
  data: unknown,
  context: { fields: Map<string, string>; inputType: string },
  scope: "projection" | "operand" | "item" = "projection",
): string {
  const operand = (item: unknown) =>
    expression(item, context, scope === "item" ? "item" : "operand");
  if (Array.isArray(data)) return "[" + data.map(operand).join(", ") + "]";
  if (!object(data)) return value(data);
  const [key, arg] = Object.entries(data)[0] ?? [];
  if (key === "$get" && typeof arg === "string") {
    if (arg === "$$INPUT") return "$$INPUT<" + context.inputType + ">";
    const field =
      scope === "projection"
        ? context.fields.get(arg)
        : scope === "item" && arg.startsWith("$$INPUT.")
          ? context.fields.get(arg.slice("$$INPUT.".length))
          : undefined;
    return field ?? "Get<" + value(arg) + ">";
  }
  if (key === "$literal") return "Literal<" + value(arg) + ">";
  for (const [name, [word]] of unary)
    if (word === key) return name + "<" + operand(arg) + ">";
  const operator = operators.get(key);
  if (operator && object(arg) && !(key === "$round" && !("places" in arg))) {
    const [name, keys] = operator;
    const args = keys
      .filter((k) => Object.hasOwn(arg, k))
      .map((k) => {
        if (k === "params") return value(arg[k]);
        if (
          (key === "$each" && k === "return") ||
          (key === "$filter" && k === "where")
        )
          return expression(arg[k], context, "item");
        return operand(arg[k]);
      });
    return name + "<" + args.join(", ") + ">";
  }
  return "Serialized<" + value(data) + ">";
}

function fieldType(sample: unknown) {
  switch (typeof sample) {
    case "string":
      return "string";
    case "boolean":
      return "boolean";
    case "number":
      return "numeric";
    default:
      return Array.isArray(sample) ? "unknown[]" : "unknown";
  }
}

/** Import a saved document or JSON text. Sample fields are hints for direct lookups. */
export function importQuery(
  document: unknown,
  options: { input?: unknown } = {},
): string {
  const doc = typeof document === "string" ? JSON.parse(document) : document;
  if (!object(doc) || doc.commonQueryVersion !== "0.1.0")
    throw new Error("Expected commonQueryVersion 0.1.0");
  for (const key of Object.keys(doc))
    if (!["commonQueryVersion", "query", "metadata", "requires"].includes(key))
      throw new Error("Unsupported query document field " + key);
  if (!validate(doc)) {
    const errors = validate.errors ?? [];
    const error =
      errors.find((e) => e.keyword === "propertyNames") ??
      errors.find((e) => e.keyword === "required") ??
      errors[0];
    throw new Error(
      "Invalid CommonQuery document " +
        (error?.instancePath ?? "") +
        " " +
        (error?.params.propertyName ?? error?.message ?? ""),
    );
  }
  const fields = new Map<string, string>();
  const lines = [
    'import "@common-query/core";',
    "using CommonQuery;",
    "using CommonQuery.Expr;",
    "",
  ];
  const input = options.input;
  if (object(input)) {
    lines.push("model Input {");
    for (const [name, sample] of Object.entries(input)) {
      if (!/^[a-zA-Z_][a-zA-Z_0-9]*$/.test(name)) continue;
      fields.set(pathStep(name), "Input." + identifier(name));
      lines.push("  " + identifier(name) + ": " + fieldType(sample) + ";");
    }
    lines.push("}", "");
  }
  const inputType = object(input) ? "Input" : fieldType(input);
  const context = { fields, inputType };
  const args = ["Versions.v0_1_0"];
  if (doc.metadata || doc.requires) args.push(value(doc.metadata ?? null));
  if (doc.requires) args.push(value(doc.requires));
  const decorators = [
    "@query(" + args.join(", ") + ")",
    "@input(" + inputType + ")",
  ];
  const query = doc.query;
  if (object(query) && Object.keys(query).every((k) => !/^\$(?!\$)/.test(k))) {
    lines.push(...decorators, "model Output {");
    for (const [key, item] of Object.entries(query)) {
      lines.push(
        "  @value(" + expression(item, context) + ")",
        "  " + identifier(key.replace(/^\$\$/, "$")) + ": unknown;",
      );
    }
  } else {
    lines.push(
      "model Output {",
      ...decorators.map((line) => "  " + line),
      "  @value(" + expression(query, context) + ")",
      "  result: unknown;",
    );
  }
  return [...lines, "}", ""].join("\n");
}
