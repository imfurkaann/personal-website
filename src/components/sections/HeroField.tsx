"use client";

import dynamic from "next/dynamic";

// Parçacık alanı yalnızca tarayıcıda yüklenir.
const ParticleField = dynamic(() => import("./ParticleField"), { ssr: false });

export function HeroField() {
  return <ParticleField />;
}

// İç sayfaların sabit, hafif arka planı.
export function PageField() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10">
      <ParticleField calm />
    </div>
  );
}
