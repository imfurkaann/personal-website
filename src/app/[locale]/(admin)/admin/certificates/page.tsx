import { getTranslations, setRequestLocale } from "next-intl/server";
import { AdminHeading, EmptyState, ListRow, NewButton, Notice } from "@/components/admin/Parts";
import { listCertificates } from "@/lib/admin/data";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ saved?: string; deleted?: string }>;
};

export default async function AdminCertificatesPage({ params, searchParams }: Props) {
  const { locale } = await params;
  const { saved, deleted } = await searchParams;
  setRequestLocale(locale);
  const [t, c, items] = await Promise.all([
    getTranslations("admin.certificates"),
    getTranslations("admin.common"),
    listCertificates(),
  ]);

  return (
    <>
      <AdminHeading
        title={t("title")}
        description={t("text")}
        action={<NewButton href="/admin/certificates/new">{t("new")}</NewButton>}
      />
      {saved && <Notice>{c("saved")}</Notice>}
      {deleted && <Notice>{c("deleted")}</Notice>}
      {items.length === 0 ? (
        <EmptyState
          title={t("empty.title")}
          text={t("empty.text")}
          action={<NewButton href="/admin/certificates/new">{t("new")}</NewButton>}
        />
      ) : (
        <ul className="flex flex-col gap-3">
          {items.map((item) => (
            <ListRow
              key={item.id}
              href={`/admin/certificates/${item.id}`}
              title={item.name}
              meta={`${item.issuer} · ${item.year}`}
              editLabel={c("edit")}
            />
          ))}
        </ul>
      )}
    </>
  );
}
