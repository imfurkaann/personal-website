import { getTranslations } from "next-intl/server";
import { Link } from "@/lib/i18n/navigation";
import { LocaleSwitcher } from "@/components/ui/LocaleSwitcher";
import { getProfile } from "@/lib/content";

export async function Header() {
  const t = await getTranslations("nav");
  const profile = await getProfile();

  return (
    <header className="border-b border-rule">
      <nav
        aria-label={t("label")}
        className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-6 py-4"
      >
        <Link href="/" className="font-display text-xl hover:text-accent">
          {profile.name}
        </Link>
        <div className="flex items-center gap-6">
          <ul className="flex gap-5 text-sm">
            <li>
              <Link href="/projects" className="hover:text-accent">
                {t("projects")}
              </Link>
            </li>
            <li>
              <Link href="/about" className="hover:text-accent">
                {t("about")}
              </Link>
            </li>
          </ul>
          <LocaleSwitcher />
        </div>
      </nav>
    </header>
  );
}
