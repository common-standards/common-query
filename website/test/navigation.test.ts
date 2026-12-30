import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import {
  navigation,
  sectionForPath,
  sidebar,
  sidebarLinks,
} from "../src/config/navigation.ts";

test("each internal navigation link has a source page", () => {
  const links = navigation.sections.flatMap(({ items, sidebar }) => [
    ...items,
    ...sidebarLinks(sidebar),
  ]);
  if (navigation.cta) links.push(navigation.cta);

  for (const { href } of links) {
    if (!href.startsWith("/")) continue;
    const slug = href.split("#")[0].replace(/^\/|\/$/g, "");
    assert.ok(
      [
        `src/content/docs/${slug}.md`,
        `src/content/docs/${slug}.mdx`,
        `src/content/docs/${slug}/index.md`,
        `src/content/docs/${slug}/index.mdx`,
        `src/pages/${slug}/index.astro`,
      ].some((file) => existsSync(file)),
      href,
    );
  }
});

test("section lookup highlights the navbar only for section pages", () => {
  assert.equal(sectionForPath("/expressions/filter/")?.label, "Reference");
  assert.equal(sectionForPath("/paths")?.label, "Reference");
  assert.equal(sectionForPath("/reference/sdks/go/")?.label, "Reference");
  assert.equal(sectionForPath("/getting-started/")?.label, "Getting started");
  assert.equal(sectionForPath("/"), undefined);
  assert.equal(sectionForPath("/playground/"), undefined);
});

test("the native sidebar includes links from each navbar section", () => {
  function flatten(items: typeof sidebar): string[] {
    return items.flatMap((item) =>
      "items" in item ? flatten(item.items) : [item.link],
    );
  }

  const links = flatten(sidebar);
  for (const section of navigation.sections)
    for (const { href } of section.items) assert.ok(links.includes(href), href);
});

test("Getting started is a top-level sidebar link", () => {
  const items = sidebar.filter(({ label }) => label === "Getting started");
  assert.equal(items.length, 1);
  assert.ok("link" in items[0]);
  assert.equal(items[0].link, "/getting-started/");
});
