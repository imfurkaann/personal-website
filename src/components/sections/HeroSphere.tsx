"use client";

import dynamic from "next/dynamic";

// Küre yalnızca ana sayfada ve yalnızca tarayıcıda yüklenir.
const ParticleSphere = dynamic(() => import("./ParticleSphere"), { ssr: false });

export function HeroSphere() {
  return <ParticleSphere />;
}
