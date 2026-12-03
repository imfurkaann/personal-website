import { getLocale } from "next-intl/server";
import { getTranslations } from "next-intl/server";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { getProfile } from "@/lib/content";
import type { Locale } from "@/lib/i18n/routing";
import { HeroSphere } from "./HeroSphere";

// Açılış: noktalardan oluşan dalgalı küre ve altında kısa tanıtım.
export async function Hero() {
  const [t, locale, profile] = await Promise.all([
    getTranslations("hero"),
    getLocale() as Promise<Locale>,
    getProfile(),
  ]);

  return (
    <section
      aria-labelledby="hero-title"
      className="flex min-h-[calc(100svh-4rem)] flex-col"
    >
      <div className="relative min-h-[26rem] flex-1">
        <HeroSphere />
      </div>

      <div className="wrap pt-4 pb-16 sm:pb-20">
        <p className="mb-3 text-lede font-medium text-accent">{profile.title[locale]}</p>
        <h1 id="hero-title" className="text-display">
          {profile.name}
        </h1>
        <p className="mt-6 max-w-2xl text-lede text-muted">{profile.intro[locale]}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink href="/projects">{t("ctaProjects")}</ButtonLink>
          <ButtonLink href="/contact" variant="secondary">
            {t("ctaContact")}
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
