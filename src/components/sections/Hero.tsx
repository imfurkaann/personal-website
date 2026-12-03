import { getLocale, getTranslations } from "next-intl/server";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { getProfile } from "@/lib/content";
import type { Locale } from "@/lib/i18n/routing";
import { HeroField } from "./HeroField";

// Tek ekranlık açılış: parçacık alanının ortasında ad, kısa tanıtım ve iki yönlendirme.
export async function Hero() {
  const [t, locale, profile] = await Promise.all([
    getTranslations("hero"),
    getLocale() as Promise<Locale>,
    getProfile(),
  ]);

  return (
    <section aria-labelledby="hero-title" className="relative flex h-full items-center justify-center">
      <HeroField />
      <div className="wrap relative flex max-w-3xl flex-col items-center gap-5 text-center">
        <div
          aria-hidden="true"
          className="absolute -inset-x-6 -inset-y-10 -z-10 rounded-[3rem] bg-paper/90 blur-2xl"
        />
        <h1 id="hero-title" className="text-display font-bold text-ink [text-shadow:0_0_1.5rem_var(--paper),0_0_0.5rem_var(--paper)]">
          {profile.name}
        </h1>
        <p className="max-w-xl text-lede text-muted">{profile.intro[locale]}</p>
        <div className="mt-2 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/iletisim">{t("ctaContact")}</ButtonLink>
          <ButtonLink href="/blog" variant="secondary">
            {t("ctaBlog")}
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
