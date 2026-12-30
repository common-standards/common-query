import { languages, type Language } from "./languages.ts";
import type { CatalogEntry, CatalogFilter } from "./types.ts";
import { sdks } from "./sdks.ts";

export type Implementation =
  | { language: Language; status: "planned"; issue: number }
  | {
      language: Language;
      status: "preview";
      source: string;
      test: string;
      api: string;
    };

export interface PackageEntry extends CatalogEntry {
  implementations: Implementation[];
}

export function plannedImplementations(
  issues: Partial<Record<Language, number>>,
): Implementation[] {
  return Object.entries(issues).map(([language, issue]) => ({
    language: language as Language,
    status: "planned",
    issue,
  }));
}

export function builtInImplementation(
  language: Language,
  api: string,
  source: string,
  test: string,
): Implementation {
  const sdk = sdks.find(({ id }) => id === language);
  if (!sdk || !("source" in sdk)) {
    throw new Error(`Missing SDK source for ${language}`);
  }
  const { directory } = sdk.source;
  return {
    language,
    status: "preview",
    api,
    source: `${directory}/${source}`,
    test: `${directory}/${test}`,
  };
}

export function languageFilter(entries: PackageEntry[]): CatalogFilter {
  const languagesInCatalog = new Set(
    entries.flatMap(({ implementations }) =>
      implementations.map(({ language }) => language),
    ),
  );
  return {
    id: "language",
    label: "Language",
    options: [...languagesInCatalog].map((value) => ({
      value,
      label: languages[value],
    })),
  };
}
