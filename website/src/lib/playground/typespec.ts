import {
  compile,
  createServer,
  createSourceFile,
  getSourceFileKindFromExt,
  getSourceLocation,
  type CompilerHost,
} from "@typespec/compiler";
import { TextDocument } from "vscode-languageserver-textdocument";
import * as core from "@common-query/core";
import * as std from "../../../node_modules/@typespec/compiler/dist/src/lib/tsp-index.js";
import * as intrinsic from "../../../node_modules/@typespec/compiler/dist/src/lib/intrinsic/tsp-index.js";
import sources from "./typespec-files.json" with { type: "json" };
import { importQuery } from "@common-query/core/importer";
import { pretty } from "../pretty.ts";
export { importQuery };

const compiler = "/node_modules/@typespec/compiler";
const hooks = new Map<string, object>([
  [compiler + "/dist/src/lib/tsp-index.js", std],
  [compiler + "/dist/src/lib/intrinsic/tsp-index.js", intrinsic],
  ["/node_modules/@common-query/core/dist/index.js", core],
]);

function missing(path: string): never {
  throw Object.assign(new Error("Unavailable in the playground: " + path), {
    code: "ENOENT",
  });
}

/** Isolate each compile. User imports can only resolve bundled libraries. */
function createHost(source: string) {
  const files = new Map(Object.entries(sources));
  for (const path of hooks.keys()) files.set(path, "");
  files.set("/main.tsp", source);
  const output: string[] = [];
  const host: CompilerHost = {
    getExecutionRoot: () => compiler,
    getLibDirs: () => [compiler + "/lib/std"],
    getSourceFileKind: getSourceFileKindFromExt,
    async getJsImport(path) {
      return hooks.get(path) ?? missing(path);
    },
    async readFile(path) {
      return createSourceFile(files.get(path) ?? missing(path), path);
    },
    async readUrl(path) {
      return missing(path);
    },
    async stat(path) {
      const file = files.has(path);
      if (
        !file &&
        !Array.from(files.keys()).some((key) => key.startsWith(path + "/"))
      )
        missing(path);
      return { isFile: () => file, isDirectory: () => !file };
    },
    async readDir(path) {
      return [
        ...new Set(
          Array.from(files.keys())
            .filter((key) => key.startsWith(path + "/"))
            .map((key) => key.slice(path.length + 1).split("/")[0]),
        ),
      ];
    },
    async writeFile(path, content) {
      if (path.endsWith(".query.json")) output.push(content);
    },
    async mkdirp() {
      return undefined;
    },
    async rm() {},
    async realpath(path) {
      return path;
    },
    pathToFileURL: (path) => "file://" + path,
    fileURLToPath: (url) => new URL(url).pathname,
    logSink: { log() {} },
  };
  return { host, output };
}
export async function compileQuery(source: string) {
  const { host, output } = createHost(source);
  const program = await compile(host, "/main.tsp", {
    emit: ["@common-query/core"],
    outputDir: "/out",
  });
  const error = program.diagnostics.find((d) => d.severity === "error");
  if (error) {
    const location = getSourceLocation(error.target);
    const pos = location?.file.getLineAndCharacterOfPosition(location.pos);
    throw new Error(
      (pos
        ? "Line " + (pos.line + 1) + ", column " + (pos.character + 1) + " — "
        : "") + error.message,
    );
  }
  if (output.length !== 1)
    throw new Error("Declare exactly one @query in the playground.");
  const json = JSON.parse(output[0]);
  importQuery(json);
  return pretty(json);
}

/** Use a snapshot so an outstanding request cannot read a newer draft. */
export async function suggest(source: string, offset: number) {
  const uri = "file:///main.tsp";
  const document = TextDocument.create(uri, "typespec", 1, source);
  const server = createServer({
    compilerHost: createHost(source).host,
    getOpenDocumentByURL: (url) => (url === uri ? document : undefined),
    sendDiagnostics() {},
    log() {},
    async applyEdit() {
      return { applied: false };
    },
    throwInternalErrors: true,
  });
  await server.initialize({ processId: null, rootUri: null, capabilities: {} });
  server.initialized({});
  const { items } = await server.complete({
    textDocument: { uri },
    position: document.positionAt(offset),
  });
  const prefix = source.slice(0, offset).match(/[\w$]*$/)?.[0] ?? "";
  const suffix = source.slice(offset).match(/^[\w$]*/)?.[0] ?? "";
  const choices = items
    .filter((item) => item.label.toLowerCase().startsWith(prefix.toLowerCase()))
    .map((item) => ({
      label: item.label,
      insert: item.textEdit?.newText ?? item.insertText ?? item.label,
      detail:
        typeof item.documentation === "string"
          ? item.documentation
          : (item.documentation?.value ?? item.detail ?? ""),
    }))
    .sort((a, b) => a.label.localeCompare(b.label));
  return {
    start: offset - prefix.length,
    end: offset + suffix.length,
    choices,
  };
}
