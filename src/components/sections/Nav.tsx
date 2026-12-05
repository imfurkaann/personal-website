import { getLocale, getTranslations } from "next-intl/server";
import { profile } from "@/content/profile";
import { LocaleSwitch } from "@/components/ui/LocaleSwitch";
import type { Locale } from "@/lib/i18n/routing";

const links = [
  { id: "about", href: "#about" },
  { id: "experience", href: "#experience" },
  { id: "contact", href: "#contact" },
] as const;

export async function Nav() {
  const [t, locale] = await Promise.all([getTranslations("nav"), getLocale()]);
  const target: Locale = locale === "tr" ? "en" : "tr";
  const initials = `${profile.firstName[0]}${profile.lastName[0]}`;

  return (
    <header className="fixed inset-x-0 top-3 z-50 px-3 sm:top-5 sm:px-6">
      <nav
        aria-label={t("menu")}
        className="mx-auto flex h-14 max-w-[90rem] items-center justify-between rounded-pill border border-line bg-paper/75 pl-2 pr-2 shadow-pill backdrop-blur-xl"
      >
        <a
          href="#home"
          aria-label={`${profile.firstName} ${profile.lastName}, ${t("home")}`}
          className="grid h-10 w-10 place-items-center rounded-pill bg-ink text-sm font-semibold tracking-tight text-paper"
        >
          {initials}
        </a>

        <ul className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <li key={l.id}>
              <a
                href={l.href}
                className="rounded-pill px-4 py-2 text-[0.9375rem] font-medium text-muted transition-colors hover:text-ink"
              >
                {t(l.id)}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-1">
          <LocaleSwitch target={target} label={t("switchLabel")} text={t("switchTo")} />
          <a
            href="#contact"
            className="grid h-10 place-items-center rounded-pill bg-ink px-5 text-[0.9375rem] font-medium text-paper transition-transform hover:-translate-y-px md:hidden"
          >
            {t("contact")}
          </a>
        </div>
      </nav>
    </header>
  );
}
