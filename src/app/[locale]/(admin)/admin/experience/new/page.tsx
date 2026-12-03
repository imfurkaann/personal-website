import { getTranslations, setRequestLocale } from "next-intl/server";
import { AdminHeading } from "@/components/admin/Parts";
import { ExperienceForm } from "@/components/admin/forms/ExperienceForm";
import { listExperience } from "@/lib/admin/data";

type Props = { params: Promise<{ locale: string }> };

export default async function NewExperiencePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, items] = await Promise.all([getTranslations("admin.experience"), listExperience()]);

  return (
    <>
      <AdminHeading title={t("new")} />
      <ExperienceForm nextOrder={items.length + 1} />
    </>
  );
}
