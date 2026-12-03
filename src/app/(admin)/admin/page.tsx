import { getLocale, getTranslations } from "next-intl/server";
import { AdminHeading, ListRow, Notice, Pill } from "@/components/admin/Parts";
import { Link } from "@/lib/i18n/navigation";
import { listExperience, listPosts } from "@/lib/admin/data";

export default async function AdminOverview() {
  const locale = await getLocale();
  const [t, posts, experience] = await Promise.all([
    getTranslations("admin"),
    listPosts(),
    listExperience(),
  ]);

  const drafts = posts.items.filter((p) => !p.published);
  const stats = [
    {
      key: "posts",
      href: "/admin/posts",
      count: posts.tableMissing ? 0 : posts.items.length,
      note: posts.tableMissing ? "" : t("overview.drafts", { count: drafts.length }),
    },
    { key: "experience", href: "/admin/experience", count: experience.length, note: "" },
  ] as const;

  return (
    <>
      <AdminHeading title={t("overview.title")} description={t("overview.text")} />

      {posts.tableMissing && <Notice tone="warning">{t("overview.postsMissing")}</Notice>}

      <ul className="grid gap-4 sm:grid-cols-2">
        {stats.map((s) => (
          <li key={s.key}>
            <Link
              href={s.href}
              className="flex h-full flex-col gap-1 rounded-card border border-line bg-surface p-5 hover:border-accent"
            >
              <span className="text-muted">{t(`nav.${s.key}`)}</span>
              <span className="font-display text-5xl font-semibold tracking-tight">{s.count}</span>
              <span className="min-h-6 text-sm text-muted">{s.note}</span>
            </Link>
          </li>
        ))}
      </ul>

      <section aria-labelledby="recent-title" className="mt-14 flex flex-col gap-4">
        <h2 id="recent-title" className="text-2xl tracking-tight">
          {t("overview.recentPosts")}
        </h2>
        {posts.items.length === 0 ? (
          <p className="text-muted">{t("overview.noPosts")}</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {posts.items.slice(0, 4).map((post) => (
              <ListRow
                key={post.slug}
                href={`/admin/posts/${post.slug}`}
                title={locale === "en" ? post.title_en : post.title_tr}
                meta={post.published_at}
                editLabel={t("common.edit")}
                pills={
                  <Pill tone={post.published ? "accent" : "neutral"}>
                    {post.published ? t("posts.published") : t("posts.draft")}
                  </Pill>
                }
              />
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
