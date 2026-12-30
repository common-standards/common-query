import { groups } from "../lib/catalog/expressions.ts";

export interface NavLink {
  label: string;
  href: string;
  code?: boolean;
  badge?: { text: string; variant: "note" };
}

interface SidebarGroup {
  label: string;
  items: SidebarItem[];
  collapsed?: boolean;
}

type SidebarItem = NavLink | SidebarGroup;

interface Section {
  label: string;
  items: NavLink[];
  sidebar: SidebarItem[];
  prefix?: string;
}

const playground = { label: "Playground", href: "/playground/" };
const welcomeItems = [
  { label: "Overview", href: "/" },
  { label: "Getting started", href: "/getting-started/" },
  { label: "About CommonQuery", href: "/about/" },
  playground,
];
const guides = { label: "Guides", href: "/guides/" };
const tutorials = { label: "Tutorials", href: "/tutorials/" };
const concepts = { label: "Concepts", href: "/concepts/" };
const expressions = { label: "Expressions", href: "/expressions/" };
const paths = { label: "Paths and scopes", href: "/paths/" };
const typeSpec = { label: "TypeSpec", href: "/typespec/" };
const sdkReference = { label: "SDK reference", href: "/reference/sdks/" };
const sdkReferences = ["TypeScript", "Python", "Go"].map((label) => ({
  label,
  href: `/reference/sdks/${label.toLowerCase()}/`,
}));

const catalogHome = { label: "Catalog overview", href: "/catalog/" };
export const catalogs = [
  {
    label: "SDKs",
    href: "/catalog/runtimes/",
    description:
      "Find an SDK and check which CommonQuery versions it supports.",
  },
  {
    label: "Formats",
    href: "/catalog/formats/",
    description:
      "Find formats for parsing input and serializing query results.",
  },
  {
    label: "Transforms",
    href: "/catalog/transforms/",
    description:
      "Browse planned transform packages and see proposed function examples.",
  },
  {
    label: "Examples",
    href: "/catalog/examples/",
    description:
      "Find executable fixture examples by data shape, keyword, and feature.",
  },
];

export const navigation: { sections: Section[]; cta?: NavLink } = {
  sections: [
    {
      label: "Learn more",
      items: [...welcomeItems, guides, tutorials, concepts],
      sidebar: [
        { label: "Welcome", items: welcomeItems },
        {
          label: guides.label,
          items: [
            { ...guides, label: "All guides" },
            { label: "Run a query", href: "/guides/run-a-query/" },
            { label: "TypeSpec examples", href: "/guides/typespec-examples/" },
          ],
        },
        {
          label: tutorials.label,
          items: [
            { ...tutorials, label: "All tutorials" },
            {
              label: "Build an inventory summary",
              href: "/tutorials/inventory-summary/",
            },
          ],
        },
        {
          label: concepts.label,
          items: [
            { ...concepts, label: "All concepts" },
            {
              label: "Documents, queries, and expressions",
              href: "/concepts/query-documents/",
            },
          ],
        },
      ],
    },
    {
      label: "Reference",
      items: [expressions, paths, typeSpec, sdkReference],
      sidebar: [
        {
          label: "Reference",
          items: [
            expressions,
            {
              label: "Expression keywords",
              collapsed: true,
              items: [
                ...groups.map(({ title, entries }) => ({
                  label: title,
                  items: entries.map(({ name, href, status }) => ({
                    label: name,
                    code: true,
                    href,
                    badge:
                      status === "proposed"
                        ? { text: "Proposed", variant: "note" as const }
                        : undefined,
                  })),
                })),
              ],
            },
            paths,
            typeSpec,
            { label: "SDKs", items: [sdkReference, ...sdkReferences] },
          ],
        },
      ],
    },
    {
      label: "Catalog",
      items: [catalogHome, ...catalogs],
      sidebar: [{ label: "Catalog", items: [catalogHome, ...catalogs] }],
      prefix: catalogHome.href,
    },
  ],
  cta: { ...playground, label: "Open playground" },
};

export function sidebarLinks(items: SidebarItem[]): NavLink[] {
  return items.flatMap((item) =>
    "items" in item ? sidebarLinks(item.items) : [item],
  );
}

function sidebarItem(item: SidebarItem): StarlightSidebarItem {
  if ("items" in item)
    return {
      label: item.label,
      items: item.items.map(sidebarItem),
      collapsed: item.collapsed,
    };
  return {
    label: item.label,
    link: item.href,
    badge: item.badge,
    attrs: item.code ? { class: "sidebar-code" } : undefined,
  };
}

type StarlightSidebarItem =
  | {
      label: string;
      link: string;
      badge?: NavLink["badge"];
      attrs?: { class: string };
    }
  | { label: string; items: StarlightSidebarItem[]; collapsed?: boolean };

export const sidebar = navigation.sections.flatMap((section) =>
  section.sidebar.map(sidebarItem),
);

export function isCurrentPage(href: string, pathname: string) {
  return href.replace(/\/$/, "") === pathname.replace(/\/$/, "");
}

export function sectionForPath(pathname: string) {
  return navigation.sections.find(
    ({ items, sidebar, prefix }) =>
      (prefix &&
        (pathname.startsWith(prefix) || isCurrentPage(prefix, pathname))) ||
      [...items, ...sidebarLinks(sidebar)].some(({ href }) =>
        isCurrentPage(href, pathname),
      ),
  );
}
