import { getTranslations } from "next-intl/server";
import { savePost } from "@/lib/admin/actions";
import type { PostItem } from "@/lib/admin/data";
import { EntityForm } from "../EntityForm";
import { CheckField, FormSection, MarkdownField, PairField, TextField } from "../Fields";

export async function PostForm({ item }: { item?: PostItem }) {
  const t = await getTranslations("admin.posts");

  const initial = {
    slug: item?.slug ?? "",
    titleTr: item?.title_tr ?? "",
    titleEn: item?.title_en ?? "",
    excerptTr: item?.excerpt_tr ?? "",
    excerptEn: item?.excerpt_en ?? "",
    contentTr: item?.content_tr ?? "",
    contentEn: item?.content_en ?? "",
    coverSrc: item?.cover_src ?? "",
    coverAltTr: item?.cover_alt_tr ?? "",
    coverAltEn: item?.cover_alt_en ?? "",
    published: item?.published ? "on" : "",
    publishedAt: item?.published_at ?? new Date().toISOString().slice(0, 10),
  };

  return (
    <EntityForm
      entity="posts"
      action={savePost}
      initial={initial}
      hidden={{ mode: item ? "edit" : "create" }}
      backHref="/admin/posts"
    >
      <FormSection title={t("sections.intro")}>
        <TextField name="slug" readOnly={Boolean(item)} />
        <PairField name="title" />
        <PairField name="excerpt" multiline rows={3} />
      </FormSection>
      <FormSection title={t("sections.body")} description={t("sections.bodyText")}>
        <MarkdownField name="contentTr" badge="TR" />
        <MarkdownField name="contentEn" badge="EN" />
      </FormSection>
      <FormSection title={t("sections.cover")} description={t("sections.coverText")}>
        <TextField name="coverSrc" optional />
        <PairField name="coverAlt" optional />
      </FormSection>
      <FormSection title={t("sections.publishing")}>
        <CheckField name="published" />
        <TextField name="publishedAt" type="date" />
      </FormSection>
    </EntityForm>
  );
}
