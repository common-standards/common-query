import { FORMS } from "./templates.ts";

// Most names match the JSON keys. Use the TypeSpec parameter where they differ.
const parameters: Record<string, string[]> = {
  Is: ["left", "operator", "right", "interpretation"],
  By: ["value", "order"],
  Get: ["path", "value"],
};

interface Frame {
  name: string;
  at: number;
  cuts: number[];
}

function parameterName(frame: Frame) {
  const names = Object.hasOwn(parameters, frame.name)
    ? parameters[frame.name]
    : FORMS[frame.name]?.[1];
  return names && names.length > 1 ? names[frame.cuts.length] : undefined;
}

/** Track unfinished calls as well as valid expressions. Tuples and records
 * own their commas, and quoted values can contain any delimiter. */
export function scanArguments(
  text: string,
  label?: (offset: number, name: string) => void,
) {
  const stack: Frame[] = [];
  let quote = "";
  let pending = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quote) {
      if (c === "\\") i++;
      else if (c === quote) quote = "";
      continue;
    }
    if (/\s/.test(c)) continue;
    const top = stack.at(-1);
    if (pending && top && label) {
      const name = parameterName(top);
      if (name) label(i, name);
    }
    pending = false;
    if (c === '"' || c === "`") {
      quote = c;
      continue;
    }
    if (c === "<" || c === "[" || c === "{") {
      const name =
        c === "<" ? (/[$\w]+\s*$/.exec(text.slice(0, i))?.[0].trim() ?? "") : c;
      stack.push({ name, at: i + 1, cuts: [] });
      pending = c === "<";
    } else if (c === ">" || c === "]" || c === "}") stack.pop();
    else if (c === "," && top) {
      top.cuts.push(i + 1);
      pending = true;
    }
  }
  const last = stack.at(-1);
  if (pending && last && label) {
    const name = parameterName(last);
    if (name) label(text.length, name);
  }
  return { stack, quoted: quote === '"' };
}

/** Return display hints in source order without inserting them into the expression. */
export function argumentHints(text: string) {
  const hints: { offset: number; name: string }[] = [];
  scanArguments(text, (offset, name) => hints.push({ offset, name }));
  return hints;
}
