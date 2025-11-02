"use client";

import { useState, useEffect } from "react";
import { useTheme } from "next-themes";
import { Sun, Moon, Monitor } from "lucide-react";

export function ThemeToggle() {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // This is intentional to fix hydration mismatch with next-themes
    // eslint-disable-next-line -- Intentional pattern to prevent hydration mismatch
    setMounted(true);
  }, []);

  if (!resolvedTheme || !mounted) {
    return (
      <button
        className="flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium hover:bg-accent transition-colors"
        aria-label="Theme wechseln"
      >
        <Monitor className="h-4 w-4" />
      </button>
    );
  }

  const cycleTheme = () => {
    if (theme === "light") {
      setTheme("dark");
    } else if (theme === "dark") {
      setTheme("system");
    } else {
      setTheme("light");
    }
  };

  const getIcon = () => {
    if (theme === "light") {
      return <Sun className="h-4 w-4" />;
    } else if (theme === "dark") {
      return <Moon className="h-4 w-4" />;
    } else {
      return <Monitor className="h-4 w-4" />;
    }
  };

  const getLabel = () => {
    if (theme === "light") {
      return "Hell";
    } else if (theme === "dark") {
      return "Dunkel";
    } else {
      return "System";
    }
  };

  return (
    <button
      onClick={cycleTheme}
      className="flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium hover:bg-accent transition-colors"
      aria-label={`Theme wechseln: ${getLabel()}`}
    >
      {getIcon()}
      <span className="hidden sm:inline">{getLabel()}</span>
    </button>
  );
}
