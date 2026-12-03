import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { AdminHeading } from "@/components/admin/Parts";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { ExperienceForm } from "@/components/admin/forms/ExperienceForm";
import { deleteExperience } from "@/lib/admin/actions";
import { getExperienceItem } from "@/lib/admin/data";

type Props = { params: Promise<{ locale: string; id: string }> };

export default async function EditExperiencePage({ params }: Props) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  if (!/^\d+$/.test(id)) notFound();
  const [t, item] = await Promise.all([
    getTranslations("admin.experience"),
    getExperienceItem(Number(id)),
  ]);
  if (!item) notFound();

  return (
    <>
      <AdminHeading
        title={item.company}
        description={item.role}
        action={
          <DeleteButton
            action={deleteExperience}
            field="id"
            value={String(item.id)}
            confirm={t("deleteConfirm", { name: item.company })}
          />
        }
      />
      <ExperienceForm item={item} nextOrder={item.sort_order} />
    </>
  );
}
