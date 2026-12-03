import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageIntro } from "@/components/ui/PageIntro";
import { PostList } from "@/components/sections/PostList";
import { getPosts } from "@/lib/content";
import { buildMetadata } from "@/lib/seo";
import type { Locale } from "@/lib/i18n/routing";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "blog" });
  return buildMetadata({
    locale: locale as Locale,
    path: "/blog",
    title: t("title"),
    description: t("metaDescription"),
  });
}

export default async function BlogPage({ params }: Props) {
  const { locale: raw } = await params;
  const locale = raw as Locale;
  setRequestLocale(locale);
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
