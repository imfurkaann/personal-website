import type { MetadataRoute } from "next";
import { profile } from "@/content/profile";

// Tek adres: diller çerezle seçilir, bu yüzden tek kayıt yeterli.
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: `${profile.siteUrl}/`, changeFrequency: "monthly", priority: 1 }];
}
