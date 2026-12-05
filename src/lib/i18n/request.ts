import { cookies } from "next/headers";
import { getRequestConfig } from "next-intl/server";
import { LOCALE_COOKIE, defaultLocale, isLocale } from "./routing";

// Metinler bölüm başına bir dosyada: src/messages/<dil>/<bölüm>.json
const namespaces = ["meta", "nav", "hero", "about", "experience", "process", "processResearch", "processCode", "processBug", "processDeploy", "ai", "contact"] as const;

export default getRequestConfig(async () => {
  const stored = (await cookies()).get(LOCALE_COOKIE)?.value;
  const locale = isLocale(stored) ? stored : defaultLocale;

  const entries = await Promise.all(
    namespaces.map(async (ns) => [ns, (await import(`../../messages/${locale}/${ns}.json`)).default] as const),
  );
  return { locale, messages: Object.fromEntries(entries) };
});
