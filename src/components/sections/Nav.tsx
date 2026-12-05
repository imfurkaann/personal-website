import { getLocale, getTranslations } from "next-intl/server";
import { NavBar } from "@/components/hero/NavBar";
import { profile } from "@/content/profile";
import type { Locale } from "@/lib/i18n/routing";

const SECTIONS = ["about", "experience", "process", "ai", "contact"] as const;

export async function Nav() {
  const t = await getTranslations("nav");
  const locale = (await getLocale()) as Locale;
  return (
    <NavBar
      email={profile.email}
      links={SECTIONS.map((id) => ({ id, label: t(`links.${id}`) }))}
      locale={{ target: locale === "tr" ? "en" : "tr", label: t("localeLabel"), text: t("localeText") }}
      text={{
        label: t("label"),
        home: t("home"),
        copy: t("copy"),
        copyShort: t("copyShort"),
        copyLabel: t("copyLabel"),
        copied: t("copied"),
        copiedLive: t("copiedLive"),
      }}
    />
  );
}
