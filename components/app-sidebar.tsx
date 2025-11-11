"use client";

import * as React from "react";
import {
  LayoutDashboard,
  Activity,
  Ticket,
  Settings,
  Gamepad2,
  ScrollText,
  Calendar,
  Shield,
  Wrench,
  Search,
  FileText as FileTextIcon,
  Activity as ActivityIcon,
  AlertTriangle,
  ChevronRight,
} from "lucide-react";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NavUser } from "@/components/nav-user";
import { Permission } from "@/lib/permissions";
import {
  useHasPermission,
  useHasAnyPermission,
} from "@/lib/permissions-client";

function AdminSection({
  lang,
  pathname,
  dict,
  user,
}: {
  lang: string;
  pathname: string | null;
  dict: CommonDict;
  user?: User;
}) {
  const { hasPermission: hasManageUsers, isLoading: loadingUsers } =
    useHasPermission(Permission.MANAGE_USERS);
  const { hasPermission: hasManagePermissions, isLoading: loadingPerms } =
    useHasPermission(Permission.MANAGE_PERMISSIONS);

  // Admins always have access, regardless of permission checks
  const isAdmin = user?.role === "admin";

  // Show Admin Settings if user is admin OR has either permission
  // For non-admin users, check permissions; for admins, always show
  const showAdminSettings = isAdmin || hasManageUsers || hasManagePermissions;

  if (!showAdminSettings) {
    return null;
  }

  // Check if we're on admin settings or permissions page
  const isActive =
    pathname?.startsWith(`/${lang}/admin/settings`) ||
    pathname?.startsWith(`/${lang}/admin/permissions`);

  return (
    <SidebarGroup className="mt-auto">
      <SidebarGroupContent>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              tooltip={dict.adminSettings}
              isActive={isActive}
            >
              <Link href={`/${lang}/admin/settings`}>
                <Settings className="size-4 shrink-0" />
                <span className="truncate">{dict.adminSettings}</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarMenuSub,
  SidebarMenuSubItem,
  SidebarMenuSubButton,
} from "@/components/ui/sidebar";
import type { User, CommonDict, NavItem } from "@/types";

type AppSidebarProps = React.ComponentProps<typeof Sidebar> & {
  user?: User;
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

function NavSection({
  items,
  lang,
  requiredPermission,
}: {
  items: NavItem[];
  lang: string;
  requiredPermission?: Permission;
}) {
  const pathname = usePathname();
  const permissionResult = useHasPermission(
    requiredPermission ?? ("" as Permission)
  );
  const { hasPermission, isLoading } = requiredPermission
    ? permissionResult
    : { hasPermission: true, isLoading: false };

  const isActive = (url: string) => {
    if (url === "") {
      // For dashboard/home, only match exactly /lang or /lang/
      const dashboardPath = `/${lang}`;
      return pathname === dashboardPath || pathname === `${dashboardPath}/`;
    }
    const fullUrl = `/${lang}${url}`;
    return pathname === fullUrl || pathname?.startsWith(fullUrl + "/");
  };

  if (isLoading || !hasPermission) {
    return null;
  }

  return (
    <SidebarMenu>
      {items.map((item) => (
        <SidebarMenuItem key={item.title}>
          <SidebarMenuButton
            asChild
            tooltip={item.title}
            isActive={isActive(item.url)}
          >
            <Link href={`/${lang}${item.url}`}>
              {item.icon && <item.icon />}
              <span>{item.title}</span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
  );
}

function SupportSection({
  dict,
  lang,
}: {
  dict: CommonDict & {
    support?: {
      tickets?: { title: string };
      banSuspension?: { title: string };
      otherTools?: { title: string };
      userLookup?: { title: string };
      auditLog?: { title: string };
      systemHealth?: { title: string };
      reportManager?: { title: string };
    };
  };
  lang: string;
}) {
  const pathname = usePathname();
  const [otherToolsOpen, setOtherToolsOpen] = React.useState(false);
  const { hasPermission: hasTickets } = useHasPermission(
    Permission.VIEW_TICKETS
  );
  const { hasPermission: hasBans } = useHasPermission(Permission.MANAGE_BANS);
  const { hasPermission: hasUserLookup } = useHasPermission(
    Permission.VIEW_USER_LOOKUP
  );
  const { hasPermission: hasAuditLog } = useHasPermission(
    Permission.VIEW_AUDIT_LOG
  );
  const { hasPermission: hasSystemHealth } = useHasPermission(
    Permission.VIEW_SYSTEM_HEALTH
  );
  const { hasPermission: hasReports } = useHasPermission(
    Permission.MANAGE_REPORTS
  );

  React.useEffect(() => {
    // Auto-open if current path is in other tools section
    if (
      pathname?.startsWith(`/${lang}/support/tools/user-lookup`) ||
      pathname?.startsWith(`/${lang}/support/tools/audit-log`) ||
      pathname?.startsWith(`/${lang}/support/tools/system-health`) ||
      pathname?.startsWith(`/${lang}/support/tools/report-manager`)
    ) {
      setOtherToolsOpen(true);
    }
  }, [pathname, lang]);

  const isActive = (url: string) => {
    const fullUrl = `/${lang}${url}`;
    return pathname === fullUrl || pathname?.startsWith(fullUrl + "/");
  };

  const otherToolsItems = [
    {
      title: dict.support?.userLookup?.title || "User Lookup",
      url: "/support/tools/user-lookup",
      icon: Search,
      hasPermission: hasUserLookup,
    },
    {
      title: dict.support?.auditLog?.title || "Audit Log",
      url: "/support/tools/audit-log",
      icon: FileTextIcon,
      hasPermission: hasAuditLog,
    },
    {
      title: dict.support?.systemHealth?.title || "System Health",
      url: "/support/tools/system-health",
      icon: ActivityIcon,
      hasPermission: hasSystemHealth,
    },
    {
      title: dict.support?.reportManager?.title || "Report Manager",
      url: "/support/tools/report-manager",
      icon: AlertTriangle,
      hasPermission: hasReports,
    },
  ].filter((item) => item.hasPermission);

  const hasAnySupportPermission =
    hasTickets ||
    hasBans ||
    hasUserLookup ||
    hasAuditLog ||
    hasSystemHealth ||
    hasReports;

  if (!hasAnySupportPermission) {
    return null;
  }

  return (
    <SidebarMenu>
      {hasTickets && (
        <SidebarMenuItem>
          <SidebarMenuButton
            asChild
            tooltip={dict.support?.tickets?.title || "Tickets"}
            isActive={isActive("/support/tickets")}
          >
            <Link href={`/${lang}/support/tickets`}>
              <Ticket className="size-4 shrink-0" />
              <span className="truncate">
                {dict.support?.tickets?.title || "Tickets"}
              </span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
      )}
      {hasBans && (
        <SidebarMenuItem>
          <SidebarMenuButton
            asChild
            tooltip={
              dict.support?.banSuspension?.title ||
              "Ban / Suspension Management"
            }
            isActive={isActive("/support/ban-suspension")}
          >
            <Link href={`/${lang}/support/ban-suspension`}>
              <Shield className="size-4 shrink-0" />
              <span className="truncate">
                {dict.support?.banSuspension?.title ||
                  "Ban / Suspension Management"}
              </span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
      )}
      {otherToolsItems.length > 0 && (
        <SidebarMenuItem>
          <SidebarMenuButton
            onClick={() => setOtherToolsOpen(!otherToolsOpen)}
            tooltip={dict.support?.otherTools?.title || "Other Tools"}
          >
            <Wrench className="size-4 shrink-0" />
            <span className="truncate">
              {dict.support?.otherTools?.title || "Other Tools"}
            </span>
            <ChevronRight
              className={`ml-auto size-4 transition-transform duration-200 ${
                otherToolsOpen ? "rotate-90" : ""
              }`}
            />
          </SidebarMenuButton>
          <SidebarMenuSub
            className={`overflow-hidden transition-all duration-200 ease-in-out ${
              otherToolsOpen ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
            }`}
          >
            <div
              className={`transition-all duration-200 ${
                otherToolsOpen
                  ? "translate-y-0 opacity-100"
                  : "-translate-y-2 opacity-0"
              }`}
            >
              {otherToolsItems.map((item) => (
                <SidebarMenuSubItem key={item.title}>
                  <SidebarMenuSubButton asChild isActive={isActive(item.url)}>
                    <Link href={`/${lang}${item.url}`}>
                      {item.icon && <item.icon className="size-4 shrink-0" />}
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuSubButton>
                </SidebarMenuSubItem>
              ))}
            </div>
          </SidebarMenuSub>
        </SidebarMenuItem>
      )}
    </SidebarMenu>
  );
}

export function AppSidebar({
  user,
  dict,
  fullDict,
  lang,
  ...props
}: AppSidebarProps) {
  const pathname = usePathname();

  // Permission checks for sections
  const { hasPermission: hasActivity, isLoading: isLoadingActivity } =
    useHasPermission(Permission.VIEW_ACTIVITY);
  const {
    hasAnyPermission: hasAnySupportPermission,
    isLoading: isLoadingSupport,
  } = useHasAnyPermission([
    Permission.VIEW_TICKETS,
    Permission.MANAGE_BANS,
    Permission.VIEW_USER_LOOKUP,
    Permission.VIEW_AUDIT_LOG,
    Permission.VIEW_SYSTEM_HEALTH,
    Permission.MANAGE_REPORTS,
  ]);
  const {
    hasAnyPermission: hasAnyGameSettingsPermission,
    isLoading: isLoadingGameSettings,
  } = useHasAnyPermission([
    Permission.VIEW_GAME_SETTINGS,
    Permission.MANAGE_GAME_MODES,
    Permission.MANAGE_RULES,
    Permission.MANAGE_EVENTS,
  ]);

  const generalItems: NavItem[] = [
    {
      title: dict.dashboard,
      url: "",
      icon: LayoutDashboard,
    },
    {
      title: dict.activity,
      url: "/activity",
      icon: Activity,
    },
  ];

  const gameSettingsItems: NavItem[] = [
    {
      title: dict.settings,
      url: "/game-settings/general",
      icon: Settings,
    },
    {
      title: dict.gameModes,
      url: "/game-settings/game-modes",
      icon: Gamepad2,
    },
    {
      title: dict.rules,
      url: "/game-settings/rules",
      icon: ScrollText,
    },
    {
      title: dict.events,
      url: "/game-settings/events",
      icon: Calendar,
    },
  ];

  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              className="data-[slot=sidebar-menu-button]:p-1.5!"
            >
              <a href="#">
                <span className="text-base font-semibold">Cockpit</span>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        {!isLoadingActivity && (
          <SidebarGroup>
            <SidebarGroupLabel>{dict.general}</SidebarGroupLabel>
            <SidebarGroupContent>
              <NavSection
                items={generalItems.filter((item) => item.url === "")}
                lang={lang}
              />
              <NavSection
                items={generalItems.filter((item) => item.url === "/activity")}
                lang={lang}
                requiredPermission={Permission.VIEW_ACTIVITY}
              />
            </SidebarGroupContent>
          </SidebarGroup>
        )}
        {!isLoadingSupport && hasAnySupportPermission && (
          <SidebarGroup>
            <SidebarGroupLabel>{dict.support}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SupportSection
                dict={
                  {
                    ...dict,
                    support: fullDict?.support,
                  } as CommonDict & {
                    support?: {
                      tickets?: { title: string };
                      banSuspension?: { title: string };
                      otherTools?: { title: string };
                      userLookup?: { title: string };
                      auditLog?: { title: string };
                      systemHealth?: { title: string };
                      reportManager?: { title: string };
                    };
                  }
                }
                lang={lang}
              />
            </SidebarGroupContent>
          </SidebarGroup>
        )}
        {!isLoadingGameSettings && hasAnyGameSettingsPermission && (
          <SidebarGroup>
            <SidebarGroupLabel>{dict.gameSettings}</SidebarGroupLabel>
            <SidebarGroupContent>
              <NavSection
                items={gameSettingsItems.filter(
                  (item) => item.url === "/game-settings/general"
                )}
                lang={lang}
                requiredPermission={Permission.VIEW_GAME_SETTINGS}
              />
              <NavSection
                items={gameSettingsItems.filter(
                  (item) => item.url === "/game-settings/game-modes"
                )}
                lang={lang}
                requiredPermission={Permission.MANAGE_GAME_MODES}
              />
              <NavSection
                items={gameSettingsItems.filter(
                  (item) => item.url === "/game-settings/rules"
                )}
                lang={lang}
                requiredPermission={Permission.MANAGE_RULES}
              />
              <NavSection
                items={gameSettingsItems.filter(
                  (item) => item.url === "/game-settings/events"
                )}
                lang={lang}
                requiredPermission={Permission.MANAGE_EVENTS}
              />
            </SidebarGroupContent>
          </SidebarGroup>
        )}
      </SidebarContent>
      {user && (
        <>
          <AdminSection
            lang={lang}
            pathname={pathname}
            dict={dict}
            user={user}
          />
          <SidebarFooter>
            <NavUser
              user={user}
              dict={{
                signOut: dict.signOut,
                theme: dict.theme,
                roles: dict.roles,
              }}
              lang={lang}
            />
          </SidebarFooter>
        </>
      )}
    </Sidebar>
  );
}
