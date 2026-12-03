import { getTranslations } from "next-intl/server";
import { Link } from "@/lib/i18n/navigation";
import { readingMinutes } from "@/lib/markdown";
import { formatDate } from "@/lib/format";
import type { Post } from "@/content/posts";
import type { Locale } from "@/lib/i18n/routing";

export async function PostList({ posts, locale }: { posts: Post[]; locale: Locale }) {
  const t = await getTranslations("blog");

  return (
    <ul className="flex flex-col gap-4">
      {posts.map((post) => (
        <li key={post.slug}>
          <Link
            href={`/blog/${post.slug}`}
            className="group grid gap-x-10 gap-y-2 rounded-card border border-line bg-paper/80 p-6 transition-colors hover:border-accent sm:p-8 md:grid-cols-12"
          >
            <p className="text-muted md:col-span-3">
              <time dateTime={post.publishedAt}>{formatDate(post.publishedAt, locale)}</time>
              <span className="block text-sm">
                {t("minRead", { minutes: readingMinutes(post.content[locale]) })}
              </span>
            </p>
            <div className="flex flex-col gap-2 md:col-span-9">
              <h2 className="text-2xl tracking-tight transition-colors group-hover:text-accent-strong sm:text-3xl">
                {post.title[locale]}
              </h2>
              <p className="max-w-2xl text-muted">{post.excerpt[locale]}</p>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
