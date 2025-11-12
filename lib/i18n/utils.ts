import type { Locale } from "@/types";

const SUPPORTED_LOCALES: ReadonlyArray<Locale> = ["en", "de"] as const;

export function isSupportedLocale(locale: string): boolean {
  return SUPPORTED_LOCALES.includes(locale as Locale);
}

export function normalizeLocale(locale: string): Locale {
  return isSupportedLocale(locale) ? (locale as Locale) : "en";
}

export function localizePath(path: string, locale: Locale): string {
  if (!path.startsWith("/")) {
    return `/${locale}/${path}`;
  }
  const trimmed = path.replace(/^\/+/, "");
  return `/${locale}/${trimmed}`;
}
