import { getTranslations, setRequestLocale } from "next-intl/server";
import { AdminHeading, EmptyState, ListRow, NewButton, Notice } from "@/components/admin/Parts";
import { listExperience } from "@/lib/admin/data";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ saved?: string; deleted?: string }>;
};

export default async function AdminExperiencePage({ params, searchParams }: Props) {
  const { locale } = await params;
  const { saved, deleted } = await searchParams;
  setRequestLocale(locale);
  const [t, c, items] = await Promise.all([
    getTranslations("admin.experience"),
    getTranslations("admin.common"),
    listExperience(),
  ]);

  return (
    <>
      <AdminHeading
        title={t("title")}
        description={t("text")}
        action={<NewButton href="/admin/experience/new">{t("new")}</NewButton>}
      />
      {saved && <Notice>{c("saved")}</Notice>}
      {deleted && <Notice>{c("deleted")}</Notice>}
      {items.length === 0 ? (
        <EmptyState
          title={t("empty.title")}
          text={t("empty.text")}
          action={<NewButton href="/admin/experience/new">{t("new")}</NewButton>}
        />
      ) : (
        <ul className="flex flex-col gap-3">
          {items.map((item) => (
            <ListRow
              key={item.id}
              href={`/admin/experience/${item.id}`}
              title={item.company}
              meta={`${item.role} · ${locale === "en" ? item.period_en : item.period_tr}`}
              editLabel={c("edit")}
            />
          ))}
        </ul>
      )}
    </>
  );
}
