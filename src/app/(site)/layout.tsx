import type { ReactNode } from "react";
import { Header } from "@/components/sections/Header";
import { Footer } from "@/components/sections/Footer";
import { PageField } from "@/components/sections/HeroField";

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <PageField />
      <Header />
      <main id="main">{children}</main>
      <Footer />
    </>
  );
}
