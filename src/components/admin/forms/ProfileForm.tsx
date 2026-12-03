import { getTranslations } from "next-intl/server";
import { saveProfile } from "@/lib/admin/actions";
import type { ProfileInfo } from "@/lib/content";
import { EntityForm } from "../EntityForm";
import { FormSection, PairField, TextArea, TextField } from "../Fields";

export async function ProfileForm({ profile }: { profile: ProfileInfo }) {
  const t = await getTranslations("admin.profile");

  const initial = {
    name: profile.name,
    titleTr: profile.title.tr,
    titleEn: profile.title.en,
    email: profile.email,
    introTr: profile.intro.tr,
    introEn: profile.intro.en,
    summaryTr: profile.summary.tr,
    summaryEn: profile.summary.en,
    socials: profile.socials.map((s) => `${s.label}|${s.href}`).join("\n"),
    skills: profile.skills.join(", "),
  };

  return (
    <EntityForm entity="profile" action={saveProfile} initial={initial} backHref="/admin">
      <FormSection title={t("sections.identity")}>
        <TextField name="name" />
        <PairField name="title" />
        <TextField name="email" type="email" />
      </FormSection>
      <FormSection title={t("sections.texts")}>
        <PairField name="intro" multiline rows={3} />
        <PairField name="summary" multiline rows={6} />
      </FormSection>
      <FormSection title={t("sections.links")}>
        <TextArea name="socials" rows={3} optional mono />
        <TextArea name="skills" rows={3} optional />
      </FormSection>
    </EntityForm>
  );
}
