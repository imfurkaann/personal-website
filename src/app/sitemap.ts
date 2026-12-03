import type { MetadataRoute } from "next";
import { routing } from "@/lib/i18n/routing";
import { getPosts, getProjects } from "@/lib/content";
import { profile } from "@/content/profile";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [projects, posts] = await Promise.all([getProjects(), getPosts()]);
  const paths = [
    "",
    "/about",
    "/experience",
    "/projects",
    "/certificates",
    "/blog",
    "/contact",
    ...projects.map((project) => `/projects/${project.slug}`),
    ...posts.map((post) => `/blog/${post.slug}`),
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
