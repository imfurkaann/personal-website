import createMiddleware from "next-intl/middleware";
import type { NextRequest } from "next/server";
import { routing } from "@/lib/i18n/routing";
import { supabaseConfigured } from "@/lib/supabase/config";
import { refreshSession } from "@/lib/supabase/middleware";

const intl = createMiddleware(routing);

export default async function proxy(request: NextRequest) {
  const response = intl(request);

  if (supabaseConfigured && request.nextUrl.pathname.includes("/admin")) {
    await refreshSession(request, response);
  }

  return response;
}

export const config = {
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
