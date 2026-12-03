"use client";

import { useEffect } from "react";

// Ortak yerleşimde sayfa değişince Next, görünen bölgeyi kaydırmaz; yazı sayfası en üstten açılsın.
export function ScrollTop() {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);
  return null;
}
