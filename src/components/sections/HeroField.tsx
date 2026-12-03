"use client";

import dynamic from "next/dynamic";

// Parçacık alanı yalnızca ana sayfada ve yalnızca tarayıcıda yüklenir.
const ParticleField = dynamic(() => import("./ParticleField"), { ssr: false });

export function HeroField() {
  return <ParticleField />;
}
