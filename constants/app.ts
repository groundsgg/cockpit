/**
 * Application-wide constants
 */

/**
 * Default base URL for the application
 */
export const DEFAULT_BASE_URL = "http://localhost:3000";

/**
 * Cookie names
 */
export const LOCALE_COOKIE_NAME = "NEXT_LOCALE";
export const LOCALE_CHANGING_COOKIE_NAME = "locale-changing";

/**
 * Supported locales array
 */
export const SUPPORTED_LOCALES = ["en", "de"] as const;

/**
 * Default locale
 */
export const DEFAULT_LOCALE = "en" as const;

/**
 * Re-export time constants for convenience
 */
export { LOCALE_COOKIE_MAX_AGE, LOCALE_CHANGING_COOKIE_MAX_AGE } from "./time";
