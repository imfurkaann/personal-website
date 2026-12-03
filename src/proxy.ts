import { NextResponse, type NextRequest } from "next/server";
import { LOCALE_COOKIE, isLocale } from "@/lib/i18n/routing";
import { supabaseConfigured } from "@/lib/supabase/config";
import { refreshSession } from "@/lib/supabase/middleware";

// Eski adresler: /tr/about gibi dil önekli ya da kaldırılmış sayfalar temiz adrese yönlenir.
const renamed: Record<string, string> = {
  about: "hakkimda",
  experience: "deneyim",
  contact: "iletisim",
};
const removed = new Set(["projects", "certificates"]);

function cleanPath(pathname: string): string {
  const [first, ...rest] = pathname.split("/").filter(Boolean);
  if (!first) return "/";
  if (first === "admin") {
    return removed.has(rest[0]) ? "/admin" : pathname;
  }
  if (removed.has(first)) return "/";
  return `/${[renamed[first] ?? first, ...rest].join("/")}`;
}

export default async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const [, prefix] = pathname.split("/");

  const legacyLocale = isLocale(prefix) ? prefix : undefined;
  const target = cleanPath(legacyLocale ? pathname.slice(prefix.length + 1) || "/" : pathname);

  if (legacyLocale || target !== pathname) {
    const url = new URL(`${target}${search}`, request.url);
    const redirect = NextResponse.redirect(url, 308);
    if (legacyLocale) {
      redirect.cookies.set(LOCALE_COOKIE, legacyLocale, {
        path: "/",
        maxAge: 60 * 60 * 24 * 365,
        sameSite: "lax",
      });
    }
    return redirect;
  }

  const response = NextResponse.next();
  if (supabaseConfigured && pathname.startsWith("/admin")) {
    await refreshSession(request, response);
  }
  return response;
}

export const config = {
  matcher: ["/((?!api/|_next/|_vercel/).*)"],
};
