"use client";

import type { ReactNode } from "react";
import { scrollToSection } from "@/lib/scrollToSection";
import { useReducedMotion } from "@/lib/useReducedMotion";

export function BackToTop({ className, children }: { className?: string; children: ReactNode }) {
  const reduce = useReducedMotion();
  return (
    <a
      className={className}
      href="#home"
      onClick={(e) => {
        if (scrollToSection("home", reduce)) {
          e.preventDefault();
          history.replaceState(null, "", window.location.pathname + window.location.search);
        }
      }}
    >
      {children}
    </a>
  );
}
