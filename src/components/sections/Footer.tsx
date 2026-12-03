import { getTranslations } from "next-intl/server";
import { Link } from "@/lib/i18n/navigation";
import { getProfile } from "@/lib/content";

const items = ["about", "experience", "projects", "certificates", "blog", "contact"] as const;

export async function Footer() {
  const [t, profile] = await Promise.all([getTranslations(), getProfile()]);

  return (
    <footer className="mt-section border-t border-line">
      <div className="wrap grid gap-10 py-14 md:grid-cols-3">
        <div className="flex flex-col gap-3">
          <p className="font-display text-2xl font-semibold tracking-tight">{profile.name}</p>
          <p className="max-w-xs text-muted">{t("footer.tagline")}</p>
        </div>
        <nav aria-label={t("footer.nav")}>
          <ul className="grid grid-cols-2 gap-x-6 gap-y-2">
            {items.map((key) => (
              <li key={key}>
                <Link href={`/${key}`} className="inline-block py-1 text-muted hover:text-accent-strong">
                  {t(`nav.${key}`)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <ul className="flex flex-col gap-2">
          <li>
            <a href={`mailto:${profile.email}`} className="inline-block py-1 hover:text-accent-strong">
              {profile.email}
            </a>
          </li>
          {profile.socials.map((s) => (
            <li key={s.href}>
              <a
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block py-1 text-muted hover:text-accent-strong"
              >
                {s.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
      <p className="wrap pb-10 text-sm text-muted">
        {t("footer.rights", { year: new Date().getFullYear(), name: profile.name })}
      </p>
    </footer>
  );
}
