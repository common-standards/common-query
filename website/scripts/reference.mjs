import {
  copyFileSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  writeFileSync,
} from "node:fs";
import { fileURLToPath } from "node:url";

// The example picker groups fixtures by expression.
mkdirSync("public/reference", { recursive: true });
copyFileSync(
  fileURLToPath(import.meta.resolve("@common-query/core/reference.json")),
  "public/reference/reference.json",
);

// Bundle only the TypeSpec sources needed by the playground's in-memory host.
const files = {};
for (const name of ["@typespec/compiler", "@common-query/core"]) {
  const root = "node_modules/" + name;
  for (const path of [
    "package.json",
    "tspconfig.yaml",
    ...readdirSync(root + "/lib", { recursive: true })
      .filter((p) => p.endsWith(".tsp"))
      .map((p) => "lib/" + p),
  ]) {
    if (name === "@typespec/compiler" && !path.startsWith("lib/")) continue;
    files["/" + root + "/" + path] = readFileSync(root + "/" + path, "utf8");
  }
}
writeFileSync("src/lib/playground/typespec-files.json", JSON.stringify(files));
