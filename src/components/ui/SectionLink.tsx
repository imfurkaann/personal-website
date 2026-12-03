"use client";

import type { MouseEvent, ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";

export const SCROLL_KEY = "scrollTo";

// Adres çubuğu hep sade kalır: bölüme kaydırınca #parça eklenmez.
export function goToSection(id: string) {
  if (id === "home") window.scrollTo({ top: 0 });
  else document.getElementById(id)?.scrollIntoView();
  window.history.replaceState(null, "", window.location.pathname + window.location.search);
}

type Props = {
  id: string;
  className?: string;
  children: ReactNode;
  onNavigate?: () => void;
  "aria-current"?: "true" | undefined;
};

// Ana sayfadaysa bölüme yumuşakça kaydırır; başka sayfadaysa ana sayfaya gidip kaydırır.
export function SectionLink({ id, className, children, onNavigate, ...rest }: Props) {
  const pathname = usePathname();
  const router = useRouter();

  function onClick(event: MouseEvent<HTMLAnchorElement>) {
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    onNavigate?.();
    if (pathname === "/") {
      goToSection(id);
    } else {
      sessionStorage.setItem(SCROLL_KEY, id);
      router.push("/");
    }
  }

  return (
    <a href={id === "home" ? "/" : `/#${id}`} onClick={onClick} className={className} {...rest}>
      {children}
    </a>
  );
}
