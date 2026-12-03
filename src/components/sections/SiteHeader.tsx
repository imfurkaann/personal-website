"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { usePathname } from "next/navigation";
import { SectionLink } from "@/components/ui/SectionLink";
import { LocaleSwitcher } from "@/components/ui/LocaleSwitcher";
import { Close, Menu } from "@/components/ui/Icons";

const items = [
  { key: "home", id: "home" },
  { key: "about", id: "hakkimda" },
  { key: "experience", id: "deneyim" },
  { key: "blog", id: "blog" },
  { key: "contact", id: "iletisim" },
] as const;

export function SiteHeader() {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [seen, setSeen] = useState("home");
  const onHome = pathname === "/";
  // Ana sayfada görünen bölüm; yazı sayfasında Blog etkin sayılır.
  const current = onHome ? seen : "blog";

  useEffect(() => {
    if (!onHome) return;
    const sections = items
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => !!el);
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setSeen(entry.target.id);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    sections.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [onHome]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const isActive = (id: string) => current === id;
  const linkClass = (id: string) =>
    `rounded-full px-3 py-2 text-sm font-medium transition-colors hover:text-accent-strong ${
      isActive(id) ? "bg-accent-soft text-accent-strong" : "text-muted"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/90">
      <a
        href="#main"
        className="absolute left-4 top-2 -translate-y-20 rounded-full bg-accent px-4 py-2 text-accent-ink focus:translate-y-0"
      >
        {t("skip")}
      </a>
      <nav aria-label={t("label")} className="wrap flex h-16 items-center">
        <div className="flex w-full items-center justify-end gap-3 lg:gap-6">
          <ul className="hidden items-center gap-1 lg:flex">
            {items.map((item) => (
              <li key={item.key}>
                <SectionLink
                  id={item.id}
                  aria-current={isActive(item.id) ? "true" : undefined}
                  className={linkClass(item.id)}
                >
                  {t(item.key)}
                </SectionLink>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-2">
          <LocaleSwitcher />
          <button
            type="button"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? t("closeMenu") : t("openMenu")}
            onClick={() => setOpen((v) => !v)}
            className="inline-flex size-11 items-center justify-center rounded-full border border-line hover:border-accent hover:text-accent-strong lg:hidden"
          >
            {open ? <Close /> : <Menu />}
          </button>
          </div>
        </div>
      </nav>

      {open && (
        <div id="mobile-menu" className="border-t border-line bg-paper lg:hidden">
          <ul className="wrap flex flex-col py-3">
            {items.map((item) => (
              <li key={item.key}>
                <SectionLink
                  id={item.id}
                  onNavigate={() => setOpen(false)}
                  className={`block border-b border-line py-4 font-display text-2xl ${
                    isActive(item.id) ? "text-accent-strong" : "text-ink"
                  }`}
                >
                  {t(item.key)}
                </SectionLink>
              </li>
            ))}
          </ul>
        </div>
      )}
    </header>
  );
}
