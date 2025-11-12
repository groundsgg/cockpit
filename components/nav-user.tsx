"use client";

import {
  MoreVertical,
  LogOut,
  Languages,
  Sun,
  Moon,
  Monitor,
} from "lucide-react";
import { useParams, usePathname, useRouter } from "next/navigation";
import { useState, useEffect, startTransition } from "react";
import { useTheme } from "next-themes";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { authClient } from "@/lib/auth-client";
import type { User, NavUserDict, Locale } from "@/types";
import {
  LOCALE_COOKIE_NAME,
  LOCALE_CHANGING_COOKIE_NAME,
  LOCALE_COOKIE_MAX_AGE,
  LOCALE_CHANGING_COOKIE_MAX_AGE,
} from "@/constants/app";

// Helper function to check if badgeColor is a hex color
const isHexColor = (color: string): boolean => {
  return color.startsWith("hex:");
};

// Helper function to extract hex value
const getHexValue = (color: string): string => {
  if (isHexColor(color)) {
    return color.replace("hex:", "");
  }
  return "";
};

// Helper function to get badge style from color
const getBadgeStyle = (color: string): React.CSSProperties | undefined => {
  if (isHexColor(color)) {
    const hex = getHexValue(color);
    // Calculate text color based on background brightness
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    const brightness = (r * 299 + g * 587 + b * 114) / 1000;
    const textColor = brightness > 128 ? "#1f2937" : "#f9fafb";
    return {
      backgroundColor: hex,
      color: textColor,
    };
  }
  return undefined;
};

type NavUserProps = {
  user: User;
  dict: NavUserDict;
  lang: string;
};

export function NavUser({ user, dict, lang }: NavUserProps) {
  const { isMobile } = useSidebar();
  const pathname = usePathname();
  const router = useRouter();
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [roleBadgeProps, setRoleBadgeProps] = useState<{
    colorClasses: string;
    displayName: string;
  } | null>(null);

  const currentLocale = (lang as Locale) || "en";
  const otherLocale: Locale = currentLocale === "en" ? "de" : "en";

  useEffect(() => {
    startTransition(() => {
      setMounted(true);
    });
  }, []);

  useEffect(() => {
    if (user.role) {
      fetch(`/api/roles/badge?roleId=${encodeURIComponent(user.role)}`)
        .then((res) => res.json())
        .then((data) => {
          setRoleBadgeProps(data);
        })
        .catch(() => {
          // Fallback to defaults
          setRoleBadgeProps({
            colorClasses:
              "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200",
            displayName: user.role
              ? user.role.charAt(0).toUpperCase() + user.role.slice(1)
              : "User",
          });
        });
    }
  }, [user.role]);

  const handleSignOut = async () => {
    await authClient.signOut();
    window.location.href = `/${lang}/login`;
  };

  const handleLocaleToggle = (event: Event) => {
    event.preventDefault();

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

  const handleThemeToggle = (event: Event) => {
    event.preventDefault();

    // Determine next theme and switch immediately
    const nextTheme =
      theme === "light" ? "dark" : theme === "dark" ? "system" : "light";
    setTheme(nextTheme);
  };

  const getThemeIcon = () => {
    if (!mounted || !resolvedTheme) {
      return <Monitor className="size-4" />;
    }
    if (theme === "light") {
      return <Sun className="size-4" />;
    } else if (theme === "dark") {
      return <Moon className="size-4" />;
    } else {
      return <Monitor className="size-4" />;
    }
  };

  const getThemeLabel = () => {
    if (!mounted || !resolvedTheme) {
      return dict.theme.system;
    }
    if (theme === "light") {
      return dict.theme.light;
    } else if (theme === "dark") {
      return dict.theme.dark;
    } else {
      return dict.theme.system;
    }
  };

  const getLocaleLabel = () => {
    return currentLocale === "en" ? "English" : "Deutsch";
  };

  const initials = user.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : user.email
      ? user.email.slice(0, 2).toUpperCase()
      : "U";

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
            >
              <Avatar className="h-8 w-8 rounded-lg">
                {user.avatar ? (
                  <AvatarImage
                    src={user.avatar}
                    alt={user.name || user.email || "User"}
                  />
                ) : null}
                <AvatarFallback className="rounded-lg">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="truncate font-medium">
                    {user.name || user.email || "User"}
                  </span>
                  {user.role &&
                    (() => {
                      const colorClasses =
                        roleBadgeProps?.colorClasses ||
                        (user.role === "admin"
                          ? "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200"
                          : user.role === "guest"
                            ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
                            : "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200");
                      const badgeStyle = roleBadgeProps?.colorClasses
                        ? getBadgeStyle(roleBadgeProps.colorClasses)
                        : undefined;
                      return (
                        <span
                          className={`inline-flex items-center rounded-full px-1.5 py-0.5 text-xs font-medium shrink-0 ${
                            roleBadgeProps?.colorClasses &&
                            isHexColor(roleBadgeProps.colorClasses)
                              ? ""
                              : colorClasses
                          }`}
                          style={badgeStyle}
                        >
                          {roleBadgeProps?.displayName ||
                            (user.role === "admin"
                              ? dict.roles?.admin || "Admin"
                              : user.role === "guest"
                                ? dict.roles?.guest || "Guest"
                                : dict.roles?.user || "User")}
                        </span>
                      );
                    })()}
                </div>
                {user.email && user.name && (
                  <span className="text-muted-foreground truncate text-xs">
                    {user.email}
                  </span>
                )}
              </div>
              <MoreVertical className="ml-auto size-4" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg"
            side={isMobile ? "bottom" : "right"}
            align="end"
            sideOffset={4}
          >
            <DropdownMenuLabel className="p-0 font-normal">
              <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                <Avatar className="h-8 w-8 rounded-lg">
                  {user.avatar ? (
                    <AvatarImage
                      src={user.avatar}
                      alt={user.name || user.email || "User"}
                    />
                  ) : null}
                  <AvatarFallback className="rounded-lg">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="truncate font-medium">
                      {user.name || user.email || "User"}
                    </span>
                    {user.role &&
                      (() => {
                        const colorClasses =
                          roleBadgeProps?.colorClasses ||
                          (user.role === "admin"
                            ? "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200"
                            : user.role === "guest"
                              ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
                              : "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200");
                        const badgeStyle = roleBadgeProps?.colorClasses
                          ? getBadgeStyle(roleBadgeProps.colorClasses)
                          : undefined;
                        return (
                          <span
                            className={`inline-flex items-center rounded-full px-1.5 py-0.5 text-xs font-medium shrink-0 ${
                              roleBadgeProps?.colorClasses &&
                              isHexColor(roleBadgeProps.colorClasses)
                                ? ""
                                : colorClasses
                            }`}
                            style={badgeStyle}
                          >
                            {roleBadgeProps?.displayName ||
                              (user.role === "admin"
                                ? dict.roles?.admin || "Admin"
                                : user.role === "guest"
                                  ? dict.roles?.guest || "Guest"
                                  : dict.roles?.user || "User")}
                          </span>
                        );
                      })()}
                  </div>
                  {user.email && user.name && (
                    <span className="text-muted-foreground truncate text-xs">
                      {user.email}
                    </span>
                  )}
                </div>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem onSelect={handleLocaleToggle}>
                <Languages className="size-4" />
                <span>{getLocaleLabel()}</span>
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={handleThemeToggle}>
                {getThemeIcon()}
                <span>{getThemeLabel()}</span>
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleSignOut}>
              <LogOut />
              {dict.signOut}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
