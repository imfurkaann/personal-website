import { getTranslations } from "next-intl/server";
import { profile } from "@/content/profile";
import { ParticleField } from "@/components/ui/ParticleField";

export async function Hero() {
  const t = await getTranslations("hero");

  return (
    <section
      id="home"
      className="relative isolate flex min-h-svh flex-col justify-end overflow-hidden"
    >
      <ParticleField className="particle-field absolute inset-0 -z-10" />

      <div className="mx-auto flex w-full max-w-[90rem] flex-col gap-10 px-5 pb-8 sm:px-10 sm:pb-12 lg:flex-row lg:items-end lg:justify-between">
        <h1 className="text-display font-semibold">
          <span className="line-mask block">
            <span className="line-rise" data-delay="0">{profile.firstName}</span>
          </span>
          <span className="line-mask block">
            <span className="line-rise" data-delay="1">{profile.lastName}</span>
          </span>
        </h1>

        <div className="hero-fade flex max-w-sm flex-col gap-6 lg:pb-4">
          <p className="text-lead text-ink">{t("intro")}</p>
          <div className="flex flex-wrap gap-3">
            <a
              href={`mailto:${profile.email}`}
              className="grid h-12 place-items-center rounded-pill bg-ink px-6 text-[0.9375rem] font-medium text-paper shadow-pill transition-transform hover:-translate-y-px"
            >
              {t("primary")}
            </a>
            <a
              href={profile.github}
              className="grid h-12 place-items-center rounded-pill border border-line bg-surface px-6 text-[0.9375rem] font-medium text-ink transition-colors hover:border-ink"
            >
              {t("secondary")}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
