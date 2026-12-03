import { getTranslations } from "next-intl/server";
import { saveExperience } from "@/lib/admin/actions";
import type { ExperienceItem } from "@/lib/admin/data";
import { EntityForm } from "../EntityForm";
import { FormSection, PairField, TextField } from "../Fields";

export async function ExperienceForm({
  item,
  nextOrder,
}: {
  item?: ExperienceItem;
  nextOrder: number;
}) {
  const t = await getTranslations("admin.experience");

  const initial = {
    role: item?.role ?? "",
    company: item?.company ?? "",
    periodTr: item?.period_tr ?? "",
    periodEn: item?.period_en ?? "",
    highlightsTr: item?.highlights.map((h) => h.tr).join("\n") ?? "",
    highlightsEn: item?.highlights.map((h) => h.en).join("\n") ?? "",
    sortOrder: String(item?.sort_order ?? nextOrder),
  };

  return (
    <EntityForm
      entity="experience"
      action={saveExperience}
      initial={initial}
      hidden={item ? { id: String(item.id) } : undefined}
      backHref="/admin/experience"
    >
      <FormSection title={t("sections.job")}>
        <div className="grid gap-5 lg:grid-cols-2">
          <TextField name="role" />
          <TextField name="company" />
        </div>
        <PairField name="period" />
      </FormSection>
      <FormSection title={t("sections.highlights")} description={t("sections.highlightsText")}>
        <PairField name="highlights" multiline rows={6} optional />
      </FormSection>
      <FormSection title={t("sections.order")}>
        <TextField name="sortOrder" type="number" />
      </FormSection>
    </EntityForm>
  );
}
