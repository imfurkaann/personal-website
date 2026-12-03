import { getTranslations } from "next-intl/server";
import { PageIntro } from "@/components/ui/PageIntro";
import { ContactPanel } from "@/components/sections/ContactPanel";
import { ArrowUpRight } from "@/components/ui/Icons";
import { getProfile } from "@/lib/content";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata() {
  const t = await getTranslations("contact");
  return buildMetadata({
    path: "/iletisim",
    title: t("title"),
    description: t("metaDescription"),
  });
}

export default async function ContactPage() {
  const [t, profile] = await Promise.all([getTranslations("contact"), getProfile()]);

  return (
    <>
      <PageIntro title={t("title")} lede={t("lede")} />
      <div className="wrap flex flex-col gap-12">
        <ContactPanel email={profile.email} />

        <section aria-labelledby="socials-title" className="flex flex-col gap-4">
          <h2 id="socials-title" className="text-2xl tracking-tight">
            {t("socials")}
          </h2>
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
        </section>
      </div>
    </>
  );
}
