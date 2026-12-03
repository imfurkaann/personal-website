import { getTranslations, setRequestLocale } from "next-intl/server";
import { AdminHeading } from "@/components/admin/Parts";
import { ProjectForm } from "@/components/admin/forms/ProjectForm";
import { listProjects } from "@/lib/admin/data";

type Props = { params: Promise<{ locale: string }> };

export default async function NewProjectPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, items] = await Promise.all([getTranslations("admin.projects"), listProjects()]);

  return (
    <>
      <AdminHeading title={t("new")} />
      <ProjectForm nextOrder={items.length + 1} />
    </>
  );
}
