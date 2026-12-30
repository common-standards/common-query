// CommonQuery keywords and scope names appearing in reference prose.
const token = /(\$\$[A-Z][A-Z_]*|\$[a-z][a-z\d-]*)\b/g;

export function syntaxParts(text: string) {
  return text.split(token).map((value, index) => ({
    value,
    code: index % 2 === 1,
  }));
}
