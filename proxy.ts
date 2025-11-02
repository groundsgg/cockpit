import { match } from "@formatjs/intl-localematcher";
import Negotiator from "negotiator";
import { NextResponse } from "next/server";

const locales = ["en", "de"];
const defaultLocale = "en";

function getLocale(request: Request): string {
  // Check for saved locale preference in cookie
  const cookieHeader = request.headers.get("cookie") || "";
  const localeCookieMatch = cookieHeader.match(/NEXT_LOCALE=([^;]+)/);
  if (localeCookieMatch && locales.includes(localeCookieMatch[1])) {
    return localeCookieMatch[1];
  }

  // Fall back to browser language preferences
  const headers = new Headers(request.headers);
  const acceptLanguage = headers.get("accept-language") || "";
  const headersObject = { "accept-language": acceptLanguage };
  const languages = new Negotiator({ headers: headersObject }).languages();
  return match(languages, locales, defaultLocale);
}

export function proxy(request: Request) {
  const { pathname } = new URL(request.url);

  // Skip API routes and internal Next.js paths
  if (
    pathname.startsWith("/api/") ||
    pathname.startsWith("/_next/") ||
    pathname.startsWith("/favicon.ico")
  ) {
    return;
  }

  // Check if there is any supported locale in the pathname
  const pathnameHasLocale = locales.some(
    (locale) => pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`
  );

  if (pathnameHasLocale) {
    return;
  }

  // Redirect if there is no locale
  const locale = getLocale(request);
  const newUrl = new URL(request.url);
  newUrl.pathname = `/${locale}${pathname}`;
  return NextResponse.redirect(newUrl);
}

export const config = {
  matcher: [
    // Skip all internal paths (_next)
    "/((?!_next|api|favicon.ico).*)",
  ],
};
