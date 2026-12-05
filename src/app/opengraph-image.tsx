import { ImageResponse } from "next/og";
import { getTranslations } from "next-intl/server";
import { profile } from "@/content/profile";

export const alt = "Furkan Çelik";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const t = await getTranslations("meta");
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 96, background: "#ffffff", color: "#141414", fontFamily: "sans-serif" }}>
        <div style={{ width: 96, height: 12, background: "#1f3dff", borderRadius: 6, marginBottom: 40 }} />
        <div style={{ fontSize: 132, fontWeight: 800, letterSpacing: -4, lineHeight: 1 }}>{profile.firstName} {profile.lastName}</div>
        <div style={{ fontSize: 44, color: "#1f3dff", marginTop: 32 }}>{t("jobTitle")}</div>
      </div>
    ),
    size,
  );
}
