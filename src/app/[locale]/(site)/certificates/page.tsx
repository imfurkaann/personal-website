import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageIntro } from "@/components/ui/PageIntro";
import { CertificateList } from "@/components/sections/CertificateList";
import { getCertificates } from "@/lib/content";
import { buildMetadata } from "@/lib/seo";
import type { Locale } from "@/lib/i18n/routing";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "certificates" });
  return buildMetadata({
    locale: locale as Locale,
    path: "/certificates",
    title: t("title"),
    description: t("metaDescription"),
  });
}

export default async function CertificatesPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, items] = await Promise.all([getTranslations("certificates"), getCertificates()]);

  return (
    <>
      <PageIntro title={t("title")} lede={t("lede")} />
      <div className="wrap">
        {items.length === 0 ? <p className="text-muted">{t("empty")}</p> : <CertificateList items={items} />}
      </div>
    </>
  );
}
