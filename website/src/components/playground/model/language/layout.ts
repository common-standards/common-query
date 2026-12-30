export const layout = (text: string, width = 43) => {
  let i = 0;
  type Piece = string | { c: string; items: Piece[][]; open?: boolean };
  const group = (close: string): { items: Piece[][]; open?: boolean } => {
    const items: Piece[][] = [];
    let cur: Piece[] = [];
    for (;;) {
      if (i >= text.length) {
        items.push(cur);
        return { items, open: true };
      }
      const c = text[i];
      if (c === close) {
        i++;
        items.push(cur);
        return { items };
      }
      if (c === ",") {
        i++;
        items.push(cur);
        cur = [];
        continue;
      }
      if (c === '"') {
        const m = /^"(?:[^"\\]|\\.)*"?/.exec(text.slice(i))![0];
        cur.push(m);
        i += m.length;
        continue;
      }
      if (/\s/.test(c)) {
        i++;
        if (
          cur.length &&
          typeof cur[cur.length - 1] === "string" &&
          !/\s$/.test(String(cur[cur.length - 1]))
        )
          cur.push(" ");
        continue;
      }
      if (c === "<" || c === "[" || c === "{") {
        i++;
        const g = group({ "<": ">", "[": "]", "{": "}" }[c]);
        cur.push({ c, ...g });
        continue;
      }
      cur.push(c);
      i++;
    }
  };
  const top = group("\0").items,
    shut: Record<string, string> = { "<": ">", "[": "]", "{": "}" };
  const flat = (it: Piece[]): string =>
    it
      .map((x) =>
        typeof x === "string"
          ? x
          : x.c +
            (x.items.length === 1 && !x.items[0].length
              ? ""
              : x.items.map(flat).join(", ")) +
            (x.open ? "" : shut[x.c]),
      )
      .join("")
      .trim();
  const formatGroup = (it: Piece[], pad: string): string => {
    const f = flat(it);
    if (pad.length + f.replaceAll("\u0001", "").length <= width) return f;
    return it
      .map((x) => {
        if (typeof x === "string") return x;
        const g = flat([x]);
        if (x.items.length === 1 && !x.items[0].length) return g;
        if (
          x.items.length === 1 &&
          x.items[0].length === 1 &&
          typeof x.items[0][0] !== "string"
        )
          return x.c + formatGroup(x.items[0], pad) + (x.open ? "" : shut[x.c]);
        const p = pad + "  ";
        return (
          x.c +
          "\n" +
          x.items.map((y) => p + formatGroup(y, p)).join(",\n") +
          "\n" +
          pad +
          (x.open ? "" : shut[x.c])
        );
      })
      .join("")
      .trim();
  };
  return top.map((x) => formatGroup(x, "")).join(", ");
};
/** Find the next unfilled template argument. */
export const nextHole = (t: string, from = 0) => {
  const re = /"(?:[^"\\]|\\.)*"?|([<,[])(\s*)(?=[,>\]])/g;
  re.lastIndex = 0;
  let m;
  while ((m = re.exec(t))) {
    if (m[1]) {
      const p = m.index + 1 + m[2].length,
        q =
          m[1] === "," && m[2] === ""
            ? p
            : m[2].includes("\n")
              ? p
              : m.index + 1 + m[2].length;
      if (q >= from) return q;
    }
    re.lastIndex = Math.max(re.lastIndex, m.index + 1);
  }
  return -1;
};
