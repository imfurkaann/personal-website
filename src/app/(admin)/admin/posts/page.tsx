import { getLocale, getTranslations } from "next-intl/server";
import { AdminHeading, EmptyState, ListRow, NewButton, Notice, Pill } from "@/components/admin/Parts";
import { listPosts } from "@/lib/admin/data";

type Props = {
  searchParams: Promise<{ deleted?: string }>;
};

export default async function AdminPostsPage({ searchParams }: Props) {
  const locale = await getLocale();
  const { deleted } = await searchParams;
  const [t, c, posts] = await Promise.all([
    getTranslations("admin.posts"),
    getTranslations("admin.common"),
    listPosts(),
  ]);

  if (posts.tableMissing) {
    return (
      <>
        <AdminHeading title={t("title")} description={t("text")} />
        <EmptyState title={t("missing.title")} text={t("missing.text")} />
      </>
    );
  }

  return (
    <>
      <AdminHeading
        title={t("title")}
        description={t("text")}
        action={<NewButton href="/admin/posts/new">{t("new")}</NewButton>}
      />
      {deleted && <Notice>{c("deleted")}</Notice>}
      {posts.items.length === 0 ? (
        <EmptyState
          title={t("empty.title")}
          text={t("empty.text")}
          action={<NewButton href="/admin/posts/new">{t("new")}</NewButton>}
        />
      ) : (
        <ul className="flex flex-col gap-3">
          {posts.items.map((post) => (
            <ListRow
              key={post.slug}
              href={`/admin/posts/${post.slug}`}
              title={locale === "en" ? post.title_en : post.title_tr}
              meta={`${post.published_at} · /${post.slug}`}
              editLabel={c("edit")}
              pills={
                <Pill tone={post.published ? "accent" : "neutral"}>
                  {post.published ? t("published") : t("draft")}
                </Pill>
              }
            />
          ))}
        </ul>
      )}
    </>
  );
}
