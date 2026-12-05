import type { ComponentPropsWithoutRef, ReactNode } from "react";

type Tilt = "left" | "right" | "none";
type Props = ComponentPropsWithoutRef<"span"> & { tilt?: Tilt; children: ReactNode };

/** Kalın çerçeveli, sert gölgeli etiket. Düğme/bağlantı için `.pill` sınıfını doğrudan kullan. */
export function Pill({ tilt = "none", className = "", children, ...rest }: Props) {
  const t = tilt === "left" ? "pill-tilt-l" : tilt === "right" ? "pill-tilt-r" : "";
  return (
    <span className={`pill ${t} ${className}`} {...rest}>
      {children}
    </span>
  );
}
