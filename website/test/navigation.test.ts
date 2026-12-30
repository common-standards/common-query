import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import {
  navigation,
  sectionForPath,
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
        `src/pages/${slug}/index.astro`,
      ].some((file) => existsSync(file)),
      href,
    );
  }
});

test("section lookup matches routes and leaves full-width pages without a sidebar", () => {
  assert.equal(sectionForPath("/expressions/filter/")?.label, "Reference");
  assert.equal(sectionForPath("/paths")?.label, "Reference");
  assert.equal(sectionForPath("/getting-started/")?.label, "Getting started");
  assert.equal(sectionForPath("/"), undefined);
  assert.equal(sectionForPath("/playground/"), undefined);
});
