import { getTranslations } from "next-intl/server";
import { profile } from "@/content/profile";

export async function Contact() {
  const t = await getTranslations("contact");

  const links = [
    { label: t("github"), href: profile.links.github },
    { label: t("linkedin"), href: profile.links.linkedin },
    { label: t("email"), href: `mailto:${profile.links.email}` },
  ];

  return (
    <section aria-labelledby="contact-heading" className="flex flex-col gap-4">
      <h2 id="contact-heading" className="font-display text-3xl">
        {t("title")}
      </h2>
      <p className="text-muted">{t("text")}</p>
      <ul className="flex flex-wrap gap-x-6 gap-y-2">
        {links.map((link) => (
          <li key={link.label}>
            <a href={link.href} className="underline underline-offset-4 hover:text-accent">
              {link.label}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
