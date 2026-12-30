import data from "../../data/transform-packages.json" with { type: "json" };
import {
  plannedImplementations,
  type PackageEntry,
} from "./implementations.ts";

interface TransformFunction {
  name: string;
  description: string;
  value: string;
  params: string;
  output: string;
}

interface TransformPackage extends PackageEntry {
  functions: TransformFunction[];
}

export const transforms: TransformPackage[] = data.map(
  ({ issues, ...entry }) => ({
    ...entry,
    status: "planned",
    implementations: plannedImplementations(issues),
  }),
);
