"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import type { CommonDict } from "@/types";

type AppHeaderProps = {
  dict: CommonDict;
  fullDict?: {
    activity?: { title: string };
    support?: {
      tickets?: { title: string };
      banSuspension?: { title: string };
      otherTools?: { title: string };
      userLookup?: { title: string };
      auditLog?: { title: string };
      systemHealth?: { title: string };
      reportManager?: { title: string };
    };
    gameSettings?: {
      general?: { title: string };
      gameModes?: { title: string };
      rules?: { title: string };
      events?: { title: string };
    };
  };
  lang: string;
};

type BreadcrumbItem = {
  label: string;
  href?: string;
};

export function AppHeader({ dict, fullDict, lang }: AppHeaderProps) {
  const pathname = usePathname();

  // Generate breadcrumbs based on pathname
  const getBreadcrumbs = (): BreadcrumbItem[] => {
    const pathWithoutLang = pathname?.replace(`/${lang}`, "") || "";

    // Handle dashboard/home
    if (pathWithoutLang === "" || pathWithoutLang === "/") {
      return [{ label: dict.dashboard }];
    }

    const crumbs: BreadcrumbItem[] = [];

    // Handle activity
    if (pathWithoutLang === "/activity") {
      return [
        { label: dict.general },
        { label: fullDict?.activity?.title || dict.activity },
      ];
    }

    // Handle support pages
    if (pathWithoutLang.startsWith("/support/")) {
      crumbs.push({ label: dict.support });

      if (pathWithoutLang === "/support/tickets") {
        crumbs.push({
          label: fullDict?.support?.tickets?.title || "Tickets",
        });
      } else if (pathWithoutLang === "/support/ban-suspension") {
        crumbs.push({
          label:
            fullDict?.support?.banSuspension?.title ||
            "Ban / Suspension Management",
        });
      } else if (pathWithoutLang.startsWith("/support/tools/")) {
        crumbs.push({
          label: fullDict?.support?.otherTools?.title || "Other Tools",
        });

        if (pathWithoutLang === "/support/tools/user-lookup") {
          crumbs.push({
            label: fullDict?.support?.userLookup?.title || "User Lookup",
          });
        } else if (pathWithoutLang === "/support/tools/audit-log") {
          crumbs.push({
            label: fullDict?.support?.auditLog?.title || "Audit Log",
          });
        } else if (pathWithoutLang === "/support/tools/system-health") {
          crumbs.push({
            label: fullDict?.support?.systemHealth?.title || "System Health",
          });
        } else if (pathWithoutLang === "/support/tools/report-manager") {
          crumbs.push({
            label: fullDict?.support?.reportManager?.title || "Report Manager",
          });
        }
      }
      return crumbs;
    }

    // Handle game settings pages
    if (pathWithoutLang.startsWith("/game-settings/")) {
      crumbs.push({ label: dict.gameSettings });

      if (pathWithoutLang === "/game-settings/general") {
        crumbs.push({
          label: fullDict?.gameSettings?.general?.title || dict.settings,
        });
      } else if (pathWithoutLang === "/game-settings/game-modes") {
        crumbs.push({
          label: fullDict?.gameSettings?.gameModes?.title || dict.gameModes,
        });
      } else if (pathWithoutLang === "/game-settings/rules") {
        crumbs.push({
          label: fullDict?.gameSettings?.rules?.title || dict.rules,
        });
      } else if (pathWithoutLang === "/game-settings/events") {
        crumbs.push({
          label: fullDict?.gameSettings?.events?.title || dict.events,
        });
      }
      return crumbs;
    }

    // Handle admin settings
    if (pathWithoutLang === "/admin/settings") {
      return [{ label: dict.adminSettings }];
    }

    // Fallback to dashboard
    return [{ label: dict.dashboard }];
  };

  const breadcrumbs = getBreadcrumbs();

  return (
    <header className="flex h-(--header-height) shrink-0 items-center gap-2 border-b transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-(--header-height)">
      <div className="flex w-full items-center gap-1 px-4 lg:gap-2 lg:px-6">
        <SidebarTrigger className="-ml-1" />
        <Separator
          orientation="vertical"
          className="mx-2 data-[orientation=vertical]:h-4"
        />
        <Breadcrumb>
          <BreadcrumbList>
            {breadcrumbs.map((crumb, index) => (
              <React.Fragment key={index}>
                {index > 0 && <BreadcrumbSeparator />}
                <BreadcrumbItem>
                  {index === breadcrumbs.length - 1 ? (
                    <BreadcrumbPage className="text-base font-semibold">
                      {crumb.label}
                    </BreadcrumbPage>
                  ) : crumb.href ? (
                    <BreadcrumbLink
                      href={crumb.href}
                      className="text-base font-normal"
                    >
                      {crumb.label}
                    </BreadcrumbLink>
                  ) : (
                    <span className="text-base font-normal text-muted-foreground">
                      {crumb.label}
                    </span>
                  )}
                </BreadcrumbItem>
              </React.Fragment>
            ))}
          </BreadcrumbList>
        </Breadcrumb>
      </div>
    </header>
  );
}
