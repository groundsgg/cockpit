/**
 * Time constants in seconds
 */

export const SECOND = 1;
export const MINUTE = 60 * SECOND;
export const HOUR = 60 * MINUTE;
export const DAY = 24 * HOUR;
export const WEEK = 7 * DAY;

/**
 * Session and authentication time constants
 */
export const SESSION_EXPIRY = WEEK; // 7 days
export const SESSION_UPDATE_AGE = DAY; // 1 day
export const COOKIE_CACHE_MAX_AGE = WEEK; // 7 days

/**
 * Cookie time constants
 */
export const LOCALE_COOKIE_MAX_AGE = 365 * DAY; // 1 year
export const LOCALE_CHANGING_COOKIE_MAX_AGE = 60 * SECOND; // 1 minute

/**
 * Cache time constants
 */
export const PERMISSIONS_CACHE_TTL =
  Number(process.env.PERMISSIONS_CACHE_TTL) || 5 * MINUTE; // 5 minutes default
export const PERMISSIONS_CACHE_MAX_SIZE = 100; // Max number of cached role-permission mappings
