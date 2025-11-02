"use client";

import { usePathname } from "next/navigation";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";

type AppHeaderProps = {
  dict: {
    dashboard: string;
    users: string;
    settings: string;
    help: string;
    search: string;
  };
  lang: string;
};

export function AppHeader({ dict, lang }: AppHeaderProps) {
  const pathname = usePathname();

  // Navigation items matching app-sidebar.tsx
  const navItems = [
    { title: dict.dashboard, url: "" },
    { title: dict.users, url: "/users" },
    { title: dict.settings, url: "/settings" },
    { title: dict.help, url: "/help" },
    { title: dict.search, url: "/search" },
  ];

  // Find current page title based on pathname
  const getPageTitle = () => {
    // Remove lang prefix from pathname
    const pathWithoutLang = pathname?.replace(`/${lang}`, "") || "";

    // Find matching nav item
    const matchingItem = navItems.find((item) => {
      if (item.url === "") {
        return pathWithoutLang === "" || pathWithoutLang === "/";
      }
      return (
        pathWithoutLang === item.url ||
        pathWithoutLang.startsWith(item.url + "/")
      );
    });

    return matchingItem?.title || dict.dashboard;
  };

  const pageTitle = getPageTitle();

  return (
    <header className="flex h-(--header-height) shrink-0 items-center gap-2 border-b transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-(--header-height)">
      <div className="flex w-full items-center gap-1 px-4 lg:gap-2 lg:px-6">
        <SidebarTrigger className="-ml-1" />
        <Separator
          orientation="vertical"
          className="mx-2 data-[orientation=vertical]:h-4"
        />
        <h1 className="text-base font-medium">{pageTitle}</h1>
      </div>
    </header>
  );
}
