import { getTranslations } from "next-intl/server";
import { profile } from "@/content/profile";
import { Clocks } from "@/components/contact/Clocks";
import s from "@/components/contact/Contact.module.css";

// TODO: LinkedIn adresi kullanıcıdan gelince profile.ts'e `linkedin` olarak eklenir; düğme o zaman görünür.
const linkedin = (profile as { linkedin?: string }).linkedin;

export async function Contact() {
  const t = await getTranslations("contact");
  const year = new Date().getFullYear();

  return (
    <section id="contact" aria-labelledby="contact-title" className={`${s.panel} rounded-t-[2.5rem] bg-brand text-brand-ink`}>
      <div className="wrap section">
        <div className={s.top}>
          <h2 id="contact-title" className={`${s.title} display`}>{t("title")}</h2>
          <Clocks
            ariaLabel={t("clocksLabel")}
            labels={{
              tr: t("clocks.tr"),
              de: t("clocks.de"),
              working: t("clocks.working"),
              offline: t("clocks.offline"),
              asleep: t("clocks.asleep"),
            }}
          />
        </div>

        <div className={s.actions}>
          <a className="pill pill-tilt-l" href={profile.github} target="_blank" rel="noopener noreferrer">
            {t("github")} ↗
          </a>
          {linkedin ? (
            <a className="pill pill-tilt-r" href={linkedin} target="_blank" rel="noopener noreferrer">
              {t("linkedin")} ↗
            </a>
          ) : null}
          <a className="pill pill-tilt-l" href={`mailto:${profile.email}`}>
            {t("mail")} ↗
          </a>
          <span className={s.spacer} />
          <a className={`pill ${s.up}`} href="#home">
            ↑ {t("top")}
          </a>
        </div>

        <span className={`${s.name} display`} aria-hidden="true">
          {profile.firstName} {profile.lastName}
        </span>
        <p className={s.legal}>© {year} {profile.firstName} {profile.lastName}</p>
      </div>
    </section>
  );
}
