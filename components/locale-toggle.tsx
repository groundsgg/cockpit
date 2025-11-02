"use client";

import { useParams, usePathname, useRouter } from "next/navigation";
import { Languages } from "lucide-react";
import type { Locale } from "@/types";
import {
  LOCALE_COOKIE_NAME,
  LOCALE_CHANGING_COOKIE_NAME,
  LOCALE_COOKIE_MAX_AGE,
  LOCALE_CHANGING_COOKIE_MAX_AGE,
} from "@/constants/app";

export function LocaleToggle() {
  const params = useParams();
  const pathname = usePathname();
  const router = useRouter();

  const currentLocale = (params?.lang as Locale) || "en";
  const otherLocale: Locale = currentLocale === "en" ? "de" : "en";

  const switchLocale = () => {
    if (!pathname) {
      return;
    }

    // Disable theme transitions during locale change - set immediately
    document.documentElement.classList.add("no-theme-transition");

    // Set cookie flag to persist state across page reload
    document.cookie = `${LOCALE_CHANGING_COOKIE_NAME}=1; path=/; max-age=${LOCALE_CHANGING_COOKIE_MAX_AGE}; SameSite=Lax`;

    // Use requestAnimationFrame to ensure class is applied before navigation
    requestAnimationFrame(() => {
      // Save locale preference to cookie
      document.cookie = `${LOCALE_COOKIE_NAME}=${otherLocale}; path=/; max-age=${LOCALE_COOKIE_MAX_AGE}; SameSite=Lax`;

      // Handle root routes (/en or /de)
      if (pathname === `/${currentLocale}`) {
        router.push(`/${otherLocale}`);
        return;
      }

      // Replace the locale segment in the pathname
      const newPathname = pathname.replace(
        `/${currentLocale}`,
        `/${otherLocale}`
      );
      router.push(newPathname);
    });
  };

  const getLabel = () => {
    return currentLocale.toUpperCase();
  };

  return (
    <button
      onClick={switchLocale}
      className="flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium hover:bg-accent transition-colors"
      aria-label={`Switch language to ${otherLocale.toUpperCase()}`}
    >
      <Languages className="h-4 w-4" />
      <span className="hidden sm:inline">{getLabel()}</span>
    </button>
  );
}
