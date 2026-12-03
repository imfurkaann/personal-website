import type { ReactNode } from "react";
import { setRequestLocale } from "next-intl/server";
import { Header } from "@/components/sections/Header";

type Props = { children: ReactNode; params: Promise<{ locale: string }> };

// Ana sayfa tek ekrandır: altbilgi yoktur ve sayfa kaymaz.
export default async function HomeLayout({ children, params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <>
      <Header />
      <main id="main" className="h-[calc(100svh-4.0625rem)] overflow-hidden">
        {children}
      </main>
    </>
  );
}
