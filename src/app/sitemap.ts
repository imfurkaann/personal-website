import type { MetadataRoute } from "next";
import { routing } from "@/lib/i18n/routing";
import { getProjects } from "@/lib/content";
import { profile } from "@/content/profile";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const projects = await getProjects();
  const paths = [
    "",
    "/projects",
    "/about",
    ...projects.map((project) => `/projects/${project.slug}`),
  ];

  return paths.flatMap((path) =>
    routing.locales.map((locale) => ({
      url: `${profile.siteUrl}/${locale}${path}`,
      alternates: {
        languages: Object.fromEntries(
          routing.locales.map((l) => [l, `${profile.siteUrl}/${l}${path}`]),
        ),
      },
    })),
  );
}
