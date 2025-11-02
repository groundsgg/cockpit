import "server-only";
import { SUPPORTED_LOCALES, DEFAULT_LOCALE } from "@/constants/app";
import type { Locale } from "@/types";

/**
 * Validates that a string is a supported locale and returns it as a typed Locale.
 * Throws an error if the locale is not supported.
 *
 * @param lang - The language string to validate
 * @returns The validated locale as a typed Locale
 * @throws Error if the locale is not supported
 */
export function validateLocale(lang: string): Locale {
  if (!SUPPORTED_LOCALES.includes(lang as Locale)) {
    throw new Error(
      `Invalid locale: ${lang}. Supported locales are: ${SUPPORTED_LOCALES.join(", ")}`
    );
  }
  return lang as Locale;
}

/**
 * Gets a valid locale from a string, defaulting to DEFAULT_LOCALE if invalid.
 *
 * @param lang - The language string to validate
 * @returns The validated locale, or DEFAULT_LOCALE if invalid
 */
export function getLocaleOrDefault(lang: string): Locale {
  if (SUPPORTED_LOCALES.includes(lang as Locale)) {
    return lang as Locale;
  }
  return DEFAULT_LOCALE;
}
