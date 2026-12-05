import type { Metadata } from "next";
import { Heart } from "@/components/ui/Heart";
import s from "./selove.module.css";

export const metadata: Metadata = {
  title: "♥",
  robots: { index: false, follow: false },
  alternates: { canonical: null },
};

export default function Page() {
  return (
    <main className={s.page}>
      <Heart className={s.heart} />
    </main>
  );
}
