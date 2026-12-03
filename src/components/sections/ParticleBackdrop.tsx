"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";

// Tek kalıcı katman: sayfalar arasında yeniden kurulmaz. Yalnızca tarayıcıda yüklenir.
const ParticleField = dynamic(() => import("./ParticleField"), { ssr: false });

export function ParticleBackdrop() {
  const pathname = usePathname();
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10">
      <ParticleField forceCalm={pathname !== "/"} />
    </div>
  );
}
