import type { MetadataRoute } from "next";
import { getPosts } from "@/lib/content";
import { profile } from "@/content/profile";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await getPosts();
  const paths = [
    "",
    "/hakkimda",
    "/deneyim",
    "/blog",
    "/iletisim",
    ...posts.map((post) => `/blog/${post.slug}`),
  ];

  return paths.map((path) => ({ url: `${profile.siteUrl}${path}` }));
}
