import { defineRouteMiddleware } from "@astrojs/starlight/route-data";
import { sectionForPath } from "./config/navigation";

export const onRequest = defineRouteMiddleware((context) => {
  const route = context.locals.starlightRoute;
  const section = sectionForPath(context.url.pathname);
  const group = route.sidebar.find(
    (entry) => entry.type === "group" && entry.label === section?.label,
  );
  route.sidebar = group?.type === "group" ? group.entries : [];
  // Use Starlight's mobile menu on full-width pages as well.
  if (!section) route.hasSidebar = true;

  for (const direction of ["prev", "next"] as const) {
    const page = route.pagination[direction];
    if (page && sectionForPath(page.href) !== section) {
      route.pagination[direction] = undefined;
    }
  }
});
