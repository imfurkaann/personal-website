"use client";

import { useEffect } from "react";
import { SCROLL_KEY } from "./SectionLink";

// Başka sayfadan bir bölüm bağlantısıyla gelindiyse ana sayfada o bölüme atlar.
export function HomeScroll() {
  useEffect(() => {
    const id = sessionStorage.getItem(SCROLL_KEY);
    if (!id) return;
    sessionStorage.removeItem(SCROLL_KEY);
    requestAnimationFrame(() => {
      if (id === "home") window.scrollTo({ top: 0, behavior: "instant" });
      else document.getElementById(id)?.scrollIntoView({ behavior: "instant" });
    });
  }, []);
  return null;
}
