import type { ReactNode } from "react";
import { Header } from "@/components/sections/Header";

type Props = { children: ReactNode };

// Ana sayfa tek ekrandır: altbilgi yoktur ve sayfa kaymaz.
export default function HomeLayout({ children }: Props) {
  return (
    <>
      <Header />
      <main id="main" className="h-[calc(100svh-4.0625rem)] overflow-hidden">
        {children}
      </main>
    </>
  );
}
