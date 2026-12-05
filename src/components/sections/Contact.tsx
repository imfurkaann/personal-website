import { getLocale, getTranslations } from "next-intl/server";
import { profile } from "@/content/profile";
import { CopyEmail } from "@/components/contact/CopyEmail";
import { LocalClock } from "@/components/contact/LocalClock";

const linkedin = (profile as { linkedin?: string }).linkedin; // TODO: LinkedIn adresi profile.ts'e eklenince görünür

export async function Contact() {
  const t = await getTranslations("contact");
  const locale = await getLocale();
  const year = new Date().getFullYear();

  return (
    <section id="contact" aria-labelledby="contact-title" className="rounded-t-[2.5rem] bg-brand text-brand-ink">
      <div className="wrap section">
        <p className="label" style={{ color: "inherit", opacity: 0.85 }}>{t("kicker")}</p>
        <h2 id="contact-title" className="h-xl mt-4 max-w-[18ch] text-balance">{t("title")}</h2>
        <p className="mt-4 max-w-[48ch] text-base">{t("lead")}</p>

        <p className="display mt-10 break-all text-[clamp(1.5rem,5.2vw,3.75rem)]">{profile.email}</p>

        <div className="mt-8 flex flex-wrap gap-4">
          <a className="pill" href={`mailto:${profile.email}`}>{t("write")}</a>
          <CopyEmail email={profile.email} copy={t("copy")} copied={t("copied")} />
          <a className="pill" href={profile.github} target="_blank" rel="noopener noreferrer">GitHub</a>
          {linkedin ? (
            <a className="pill" href={linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
          ) : null}
        </div>

        <footer className="mt-24 border-t border-white/30 pt-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="display text-lg">
              {profile.firstName} {profile.lastName} <span className="font-sans text-sm font-normal">© {year}</span>
            </p>
            <a href="#home" className="underline underline-offset-4">{t("top")}</a>
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
            <LocalClock locale={locale} label={t("clock")} />
            <p className="text-sm">{t("signature")}</p>
          </div>
        </footer>
      </div>
    </section>
  );
}
