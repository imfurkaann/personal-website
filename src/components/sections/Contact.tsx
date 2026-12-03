import { getTranslations } from "next-intl/server";
import { getProfile } from "@/lib/content";

export async function Contact() {
  const t = await getTranslations("contact");
  const profile = await getProfile();

  return (
    <section aria-labelledby="contact-heading" className="flex flex-col gap-4">
      <h2 id="contact-heading" className="font-display text-3xl">
        {t("title")}
      </h2>
      <p className="text-muted">{t("text")}</p>
      <a
        href={`mailto:${profile.email}`}
        className="w-fit underline underline-offset-4 hover:text-accent"
      >
        {profile.email}
      </a>
    </section>
  );
}
