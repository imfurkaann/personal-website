import { getTranslations, setRequestLocale } from "next-intl/server";
import { AdminHeading, EmptyState, ListRow, NewButton, Notice, Pill } from "@/components/admin/Parts";
import { listProjects } from "@/lib/admin/data";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ deleted?: string }>;
};

export default async function AdminProjectsPage({ params, searchParams }: Props) {
  const { locale } = await params;
  const { deleted } = await searchParams;
  setRequestLocale(locale);
  const [t, c, items] = await Promise.all([
    getTranslations("admin.projects"),
    getTranslations("admin.common"),
    listProjects(),
  ]);

  return (
    <>
      <AdminHeading
        title={t("title")}
        description={t("text")}
        action={<NewButton href="/admin/projects/new">{t("new")}</NewButton>}
      />
      {deleted && <Notice>{c("deleted")}</Notice>}
      {items.length === 0 ? (
        <EmptyState
          title={t("empty.title")}
          text={t("empty.text")}
          action={<NewButton href="/admin/projects/new">{t("new")}</NewButton>}
        />
      ) : (
        <ul className="flex flex-col gap-3">
          {items.map((item) => (
            <ListRow
              key={item.slug}
              href={`/admin/projects/${item.slug}`}
              title={locale === "en" ? item.title_en : item.title_tr}
              meta={`/${item.slug}`}
              editLabel={c("edit")}
              pills={item.featured ? <Pill tone="accent">{t("featuredPill")}</Pill> : undefined}
            />
          ))}
        </ul>
      )}
    </>
  );
}
