import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { AdminHeading, Notice } from "@/components/admin/Parts";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { ProjectForm } from "@/components/admin/forms/ProjectForm";
import { deleteProject } from "@/lib/admin/actions";
import { getProjectItem } from "@/lib/admin/data";

type Props = {
  params: Promise<{ locale: string; slug: string }>;
  searchParams: Promise<{ created?: string }>;
};

export default async function EditProjectPage({ params, searchParams }: Props) {
  const { locale, slug } = await params;
  const { created } = await searchParams;
  setRequestLocale(locale);
  const [t, c, item] = await Promise.all([
    getTranslations("admin.projects"),
    getTranslations("admin.common"),
    getProjectItem(slug),
  ]);
  if (!item) notFound();
  const title = locale === "en" ? item.title_en : item.title_tr;

  return (
    <>
      <AdminHeading
        title={title}
        description={`/${item.slug}`}
        action={
          <DeleteButton
            action={deleteProject}
            field="slug"
            value={item.slug}
            confirm={t("deleteConfirm", { name: title })}
          />
        }
      />
      {created && <Notice>{c("created")}</Notice>}
      <ProjectForm item={item} nextOrder={item.sort_order} />
    </>
  );
}
