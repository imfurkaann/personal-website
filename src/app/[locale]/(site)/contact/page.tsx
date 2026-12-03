import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageIntro } from "@/components/ui/PageIntro";
import { ArrowUpRight } from "@/components/ui/Icons";
import { getProfile } from "@/lib/content";
import { buildMetadata } from "@/lib/seo";
import type { Locale } from "@/lib/i18n/routing";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "contact" });
  return buildMetadata({
    locale: locale as Locale,
    path: "/contact",
    title: t("title"),
    description: t("metaDescription"),
  });
}

export default async function ContactPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, profile] = await Promise.all([getTranslations("contact"), getProfile()]);

  return (
    <>
      <PageIntro title={t("title")} lede={t("lede")} />
      <div className="wrap flex flex-col gap-12">
        <a
          href={`mailto:${profile.email}`}
          className="font-display text-3xl font-semibold tracking-tight text-accent-strong underline decoration-line underline-offset-8 hover:decoration-accent sm:text-5xl"
        >
          {profile.email}
        </a>

        <ul className="border-b border-line">
          {profile.socials.map((s) => (
            <li key={s.href} className="border-t border-line">
              <a
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between py-6 text-2xl tracking-tight hover:text-accent-strong"
              >
                <span className="font-display">{s.label}</span>
                <ArrowUpRight className="size-7 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
