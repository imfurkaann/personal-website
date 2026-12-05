import { getTranslations } from "next-intl/server";
import { Bio } from "@/components/about/Bio";

export async function About() {
  const t = await getTranslations("about");
  return (
    <section id="about" aria-label={t("aria")}>
      <Bio lead={t.raw("lead") as string[]} lines={t.raw("lines") as string[]} />
    </section>
  );
}
