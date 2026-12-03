import { ImageResponse } from "next/og";
import { getProfile } from "@/lib/content";
import type { Locale } from "@/lib/i18n/routing";

export const alt = "Furkan Çelik";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Paylaşım görseli: sitenin renkleri, ad ve unvan.
export default async function OpenGraphImage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const profile = await getProfile();

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 80,
          background: "#f8fafc",
          color: "#0f172a",
        }}
      >
        <div style={{ display: "flex", fontSize: 36, color: "#0066cc" }}>
          {profile.title[locale as Locale]}
        </div>
        <div style={{ display: "flex", fontSize: 120, fontWeight: 700, marginTop: 16 }}>
          {profile.name}
        </div>
        <div style={{ display: "flex", fontSize: 32, color: "#475569", marginTop: 24 }}>
          imfurkaann.com
        </div>
      </div>
    ),
    size,
  );
}
