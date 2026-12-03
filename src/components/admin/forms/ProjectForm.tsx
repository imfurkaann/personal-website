import { getTranslations } from "next-intl/server";
import { saveProject } from "@/lib/admin/actions";
import type { ProjectItem } from "@/lib/admin/data";
import { EntityForm } from "../EntityForm";
import { CheckField, FormSection, PairField, TextArea, TextField } from "../Fields";

export async function ProjectForm({
  item,
  nextOrder,
}: {
  item?: ProjectItem;
  nextOrder: number;
}) {
  const t = await getTranslations("admin.projects");

  const initial = {
    slug: item?.slug ?? "",
    titleTr: item?.title_tr ?? "",
    titleEn: item?.title_en ?? "",
    descriptionTr: item?.description_tr ?? "",
    descriptionEn: item?.description_en ?? "",
    tech: item?.tech.join(", ") ?? "",
    links: item?.links.map((l) => `${l.label}|${l.href}`).join("\n") ?? "",
    featured: item?.featured ? "on" : "",
    imageSrc: item?.image_src ?? "",
    imageAltTr: item?.image_alt_tr ?? "",
    imageAltEn: item?.image_alt_en ?? "",
    sortOrder: String(item?.sort_order ?? nextOrder),
  };

  return (
    <EntityForm
      entity="projects"
      action={saveProject}
      initial={initial}
      hidden={{ mode: item ? "edit" : "create" }}
      backHref="/admin/projects"
    >
      <FormSection title={t("sections.content")}>
        <TextField name="slug" readOnly={Boolean(item)} />
        <PairField name="title" />
        <PairField name="description" multiline rows={5} />
      </FormSection>
      <FormSection title={t("sections.details")}>
        <TextArea name="tech" rows={2} optional />
        <TextArea name="links" rows={3} optional mono />
        <CheckField name="featured" />
        <TextField name="sortOrder" type="number" />
      </FormSection>
      <FormSection title={t("sections.image")} description={t("sections.imageText")}>
        <TextField name="imageSrc" optional />
        <PairField name="imageAlt" optional />
      </FormSection>
    </EntityForm>
  );
}
