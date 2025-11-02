import type { LucideIcon } from "lucide-react";

/**
 * Supported application locales
 */
export type Locale = "en" | "de";

/**
 * User type for authentication and profile display
 */
export type User = {
  name?: string;
  email?: string;
  avatar?: string;
};

/**
 * Navigation item type for sidebar and menu items
 */
export type NavItem = {
  title: string;
  url: string;
  icon?: LucideIcon;
};

/**
 * Theme configuration type for dictionary objects
 */
export type ThemeDict = {
  light: string;
  dark: string;
  system: string;
};

/**
 * Common dictionary type for sidebar and navigation components
 */
export type CommonDict = {
  dashboard: string;
  users: string;
  settings: string;
  help: string;
  search: string;
  signOut: string;
  theme: ThemeDict;
};

/**
 * Navigation user component dictionary type
 */
export type NavUserDict = {
  signOut: string;
  theme: ThemeDict;
};
