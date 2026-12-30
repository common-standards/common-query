export const statusLabels = {
  released: "Released",
  preview: "In development",
  planned: "Planned",
  proposed: "Proposed",
} as const;

export type CatalogStatus = Exclude<keyof typeof statusLabels, "proposed">;
export type Status = keyof typeof statusLabels;

export interface CatalogEntry {
  id: string;
  name: string;
  description: string;
  status: CatalogStatus;
  milestone?: string;
}

export interface CatalogFilter {
  id: string;
  label: string;
  options: { value: string; label: string }[];
}

export const repository = "https://github.com/common-standards/common-query";
export const issueUrl = (issue: number) => `${repository}/issues/${issue}`;
export const sourceUrl = (path: string) => `${repository}/tree/main/${path}`;
export const sourceFileUrl = (path: string) =>
  `${repository}/blob/main/${path}`;
