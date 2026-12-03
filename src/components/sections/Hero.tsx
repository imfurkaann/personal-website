import { getLocale } from "next-intl/server";
import { getProfile } from "@/lib/content";
import type { Locale } from "@/lib/i18n/routing";

export async function Hero() {
  const locale = (await getLocale()) as Locale;
  const profile = await getProfile();

  return (
    <section className="flex flex-col gap-6">
      <h1 className="font-display text-5xl leading-[1.05] tracking-tight sm:text-7xl">
        {profile.name}
      </h1>
      <p className="text-xl text-muted">{profile.title[locale]}</p>
      <p className="max-w-[60ch]">{profile.intro[locale]}</p>
    </section>
  );
}
