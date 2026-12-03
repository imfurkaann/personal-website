import { NextResponse, type NextRequest } from "next/server";
import { LOCALE_COOKIE, isLocale } from "@/lib/i18n/routing";
import { supabaseConfigured } from "@/lib/supabase/config";
import { refreshSession } from "@/lib/supabase/middleware";

// Tek sayfa yapısı: eski dil önekli ve bölüm adresleri ana sayfaya yönlenir.
// Yazı sayfaları (/blog/yazi-adi) ve /admin olduğu gibi kalır.
const home = new Set([
  "about",
  "experience",
  "contact",
  "hakkimda",
  "deneyim",
  "iletisim",
  "projects",
  "certificates",
]);

function cleanPath(pathname: string): string {
  const [first, ...rest] = pathname.split("/").filter(Boolean);
  if (!first) return "/";
  if (first === "admin") {
    return rest[0] === "projects" || rest[0] === "certificates" ? "/admin" : pathname;
  }
  if (home.has(first)) return "/";
  if (first === "blog" && rest.length === 0) return "/";
  return pathname;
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
