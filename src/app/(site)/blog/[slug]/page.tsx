import Image from "next/image";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { ScrollTop } from "@/components/ui/ScrollTop";
import { SectionLink } from "@/components/ui/SectionLink";
import { ArrowLeft } from "@/components/ui/Icons";
import { getPostBySlug, getPosts } from "@/lib/content";
import { formatDate } from "@/lib/format";
import { Markdown, readingMinutes } from "@/lib/markdown";
import { buildMetadata } from "@/lib/seo";
import type { Locale } from "@/lib/i18n/routing";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const posts = await getPosts();
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const locale = (await getLocale()) as Locale;
  const post = await getPostBySlug(slug);
  if (!post) return {};

  return buildMetadata({
    path: `/blog/${slug}`,
    title: post.title[locale],
    description: post.excerpt[locale],
  });
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const locale = (await getLocale()) as Locale;
  const post = await getPostBySlug(slug);
  if (!post) notFound();

  const t = await getTranslations("blog");

  return (
    <article className="wrap pt-12 pb-section sm:pt-16">
      <ScrollTop />
      <SectionLink
        id="blog"
        className="mb-10 inline-flex items-center gap-2 py-2 text-muted hover:text-accent-strong"
      >
        <ArrowLeft className="size-5" />
        {t("back")}
      </SectionLink>

      <header className="flex flex-col gap-6 pb-12">
        <p className="text-muted">
          <time dateTime={post.publishedAt}>{formatDate(post.publishedAt, locale)}</time>
          {" · "}
          {t("minRead", { minutes: readingMinutes(post.content[locale]) })}
        </p>
        <h1 className="text-display max-w-5xl">{post.title[locale]}</h1>
        <p className="max-w-3xl text-lede text-muted">{post.excerpt[locale]}</p>
      </header>

      {post.cover && (
        <Image
          src={post.cover.src}
          alt={post.cover.alt[locale]}
          width={1600}
          height={840}
          priority
          className="mb-12 h-auto w-full rounded-card border border-line"
        />
      )}

      <Markdown source={post.content[locale]} />
    </article>
  );
}
