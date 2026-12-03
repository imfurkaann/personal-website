import type { ReactNode } from "react";
import { Header } from "@/components/sections/Header";
import { Footer } from "@/components/sections/Footer";
import { ParticleBackdrop } from "@/components/sections/ParticleBackdrop";

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <ParticleBackdrop />
      <Header />
      <main id="main">{children}</main>
      <Footer />
    </>
  );
}
