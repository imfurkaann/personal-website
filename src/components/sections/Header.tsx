import { getProfile } from "@/lib/content";
import { SiteHeader } from "./SiteHeader";

export async function Header() {
  const profile = await getProfile();
  return <SiteHeader name={profile.name} />;
}
