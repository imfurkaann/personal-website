import { getTranslations } from "next-intl/server";
import { Link } from "@/lib/i18n/navigation";
import { getProfile } from "@/lib/content";

// Ana sayfanın kapanış bölümü.
export async function ContactBlock() {
  const [t, profile] = await Promise.all([getTranslations("contact"), getProfile()]);

  return (
    <section aria-labelledby="contact-title" className="wrap">
      <div className="rounded-card bg-accent p-8 text-accent-ink sm:p-14">
        <h2 id="contact-title" className="text-title max-w-2xl">
          {t("closing")}
        </h2>
        <p className="mt-4 max-w-xl text-lede opacity-90">{t("lede")}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a
            href={`mailto:${profile.email}`}
            className="inline-flex min-h-12 items-center rounded-full bg-accent-ink px-6 text-base font-medium text-accent hover:opacity-90"
          >
            {profile.email}
          </a>
          <Link
            href="/contact"
            className="inline-flex min-h-12 items-center rounded-full border border-accent-ink px-6 text-base font-medium hover:bg-accent-ink hover:text-accent"
          >
            {t("allWays")}
          </Link>
        </div>
      </div>
    </section>
  );
}
