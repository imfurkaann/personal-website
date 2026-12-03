"use client";

import { useTranslations } from "next-intl";
import { Moon, Sun } from "./Icons";

export function ThemeToggle() {
  const t = useTranslations("theme");

  function toggle() {
    const root = document.documentElement;
    const current =
      root.dataset.theme ??
      (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    const next = current === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {
      // Depolama kapalıysa seçim yalnızca bu sayfa için geçerli olur.
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={t("toggle")}
      title={t("toggle")}
      className="inline-flex size-11 items-center justify-center rounded-full border border-line text-ink hover:border-accent hover:text-accent"
    >
      <Sun className="when-dark" />
      <Moon className="when-light" />
    </button>
  );
}
