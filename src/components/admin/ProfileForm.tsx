import { getTranslations } from "next-intl/server";
import { Field } from "@/components/ui/Field";
import { saveProfile } from "@/lib/admin/actions";
import type { ProfileInfo } from "@/lib/content";

export async function ProfileForm({ profile }: { profile: ProfileInfo }) {
  const t = await getTranslations("admin.profile");
  const socials = profile.socials.map((s) => `${s.label}|${s.href}`).join("\n");

  return (
    <section className="flex flex-col gap-6">
      <h2 className="font-display text-2xl">{t("heading")}</h2>
      <form action={saveProfile} className="grid gap-4 sm:grid-cols-2">
        <Field label={t("name")} name="name" defaultValue={profile.name} required />
        <Field label={t("email")} name="email" type="email" defaultValue={profile.email} required />
        <Field label={t("titleTr")} name="titleTr" defaultValue={profile.title.tr} required />
        <Field label={t("titleEn")} name="titleEn" defaultValue={profile.title.en} required />
        <div className="sm:col-span-2">
          <Field label={t("introTr")} name="introTr" defaultValue={profile.intro.tr} textarea required />
        </div>
        <div className="sm:col-span-2">
          <Field label={t("introEn")} name="introEn" defaultValue={profile.intro.en} textarea required />
        </div>
        <div className="sm:col-span-2">
          <Field label={t("summaryTr")} name="summaryTr" defaultValue={profile.summary.tr} textarea rows={5} required />
        </div>
        <div className="sm:col-span-2">
          <Field label={t("summaryEn")} name="summaryEn" defaultValue={profile.summary.en} textarea rows={5} required />
        </div>
        <div className="sm:col-span-2">
          <Field label={t("socials")} name="socials" defaultValue={socials} textarea help={t("socialsHelp")} />
        </div>
        <div className="sm:col-span-2">
          <Field label={t("skills")} name="skills" defaultValue={profile.skills.join(", ")} textarea help={t("skillsHelp")} />
        </div>
        <button type="submit" className="w-fit rounded-sm bg-accent px-4 py-2 text-accent-ink sm:col-span-2">
          {t("save")}
        </button>
      </form>
    </section>
  );
}
