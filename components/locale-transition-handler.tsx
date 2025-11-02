"use client";

import { useEffect } from "react";

export function LocaleTransitionHandler() {
  useEffect(() => {
    // Check if locale-changing cookie exists
    const cookies = document.cookie.split(";");
    const localeChangingCookie = cookies.find((c) =>
      c.trim().startsWith("locale-changing=")
    );

    if (localeChangingCookie) {
      // Set the no-theme-transition class immediately to prevent transitions
      document.documentElement.classList.add("no-theme-transition");

      // Remove the cookie after a short delay to clean up
      setTimeout(() => {
        document.cookie = "locale-changing=; path=/; max-age=0";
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
