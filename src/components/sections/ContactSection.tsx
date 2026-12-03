import { getTranslations } from "next-intl/server";
import { ContactPanel } from "@/components/sections/ContactPanel";
import { Section } from "@/components/ui/Section";
import { ArrowUpRight } from "@/components/ui/Icons";
import type { ProfileInfo } from "@/lib/content";

export async function ContactSection({ profile }: { profile: ProfileInfo }) {
  const t = await getTranslations("contact");

  return (
    <Section id="iletisim" title={t("title")} lede={t("lede")}>
      <ContactPanel email={profile.email} />
      <div className="flex flex-col gap-4">
        <h3 className="text-2xl tracking-tight">{t("socials")}</h3>
        <ul className="grid gap-4 sm:grid-cols-2">
          {profile.socials.map((s) => (
            <li key={s.href}>
              <a
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex min-h-16 items-center justify-between gap-4 rounded-card border border-line bg-paper/80 px-6 py-4 transition-colors hover:border-accent hover:text-accent-strong"
              >
                <span className="text-lg font-medium">{s.label}</span>
                <ArrowUpRight className="size-5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}
