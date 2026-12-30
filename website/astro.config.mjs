import { sidebar } from "./src/config/navigation.ts";
import process from "node:process";
import starlight from "@astrojs/starlight";
import { defineConfig } from "astro/config";

export default defineConfig({
  site: process.env.DOCS_SITE_URL || undefined,
  redirects: {
    "/proposals": "/expressions/",
    "/runtimes": "/guides/run-a-query/#run-an-emitted-query",
  },
  integrations: [
    starlight({
      title: "CommonQuery",
      description: "Author queries and mappings across data sources.",
      social: [
        {
          icon: "github",
          label: "GitHub",
          href: "https://github.com/common-standards/common-query",
        },
      ],
      customCss: ["./src/styles/custom.css"],
      sidebar,
      routeMiddleware: "./src/routeData.ts",
      components: {
        PageTitle: "./src/components/starlight-overrides/PageTitle.astro",
        Header: "./src/components/starlight-overrides/Header.astro",
        Sidebar: "./src/components/starlight-overrides/Sidebar.astro",
      },
    }),
  ],
});
