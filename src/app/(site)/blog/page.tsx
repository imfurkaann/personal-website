import { getLocale, getTranslations } from "next-intl/server";
import { PageIntro } from "@/components/ui/PageIntro";
import { PostList } from "@/components/sections/PostList";
import { getPosts } from "@/lib/content";
import { buildMetadata } from "@/lib/seo";
import type { Locale } from "@/lib/i18n/routing";

export async function generateMetadata() {
  const t = await getTranslations("blog");
  return buildMetadata({
    path: "/blog",
    title: t("title"),
    description: t("metaDescription"),
  });
}

export default async function BlogPage() {
  const locale = (await getLocale()) as Locale;
  const [t, posts] = await Promise.all([getTranslations("blog"), getPosts()]);

  return (
    <>
      <PageIntro title={t("title")} lede={t("lede")} />
      <div className="wrap">
        {posts.length === 0 ? (
          <p className="text-muted">{t("empty")}</p>
        ) : (
          <PostList posts={posts} locale={locale} />
        )}
      </div>
    </>
  );
}
