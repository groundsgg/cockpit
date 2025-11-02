"use client";

import { useEffect } from "react";
import { LOCALE_CHANGING_COOKIE_NAME } from "@/constants/app";

export function LocaleTransitionHandler() {
  useEffect(() => {
    // Check if locale-changing cookie exists
    const cookies = document.cookie.split(";");
    const localeChangingCookie = cookies.find((c) =>
      c.trim().startsWith(`${LOCALE_CHANGING_COOKIE_NAME}=`)
    );

    if (localeChangingCookie) {
      // Set the no-theme-transition class immediately to prevent transitions
      document.documentElement.classList.add("no-theme-transition");

      // Remove the cookie after a short delay to clean up
      setTimeout(() => {
        document.cookie = `${LOCALE_CHANGING_COOKIE_NAME}=; path=/; max-age=0`;
        // Remove the class after theme has been applied
        requestAnimationFrame(() => {
          setTimeout(() => {
            document.documentElement.classList.remove("no-theme-transition");
          }, 100);
        });
      }, 50);
    } else {
      // Remove class if it exists from previous load
      if (document.documentElement.classList.contains("no-theme-transition")) {
        document.documentElement.classList.remove("no-theme-transition");
      }
    }
  }, []);

  return null;
}
