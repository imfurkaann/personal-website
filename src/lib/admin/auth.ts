import { adminEmail, supabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export type AdminSession =
  | { state: "unconfigured" }
  | { state: "signedOut" }
  | { state: "forbidden"; email: string }
  | { state: "admin"; email: string };

// Panelin giriş durumu. Yazma yetkisi ayrıca veritabanında (RLS) denetlenir.
export async function getAdminSession(): Promise<AdminSession> {
  if (!supabaseConfigured) return { state: "unconfigured" };
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { state: "signedOut" };
  if (!adminEmail || user.email !== adminEmail) {
    return { state: "forbidden", email: user.email ?? "" };
  }
  return { state: "admin", email: user.email };
}
