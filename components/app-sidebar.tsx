"use client";

import * as React from "react";
import {
  LayoutDashboard,
  Users,
  Settings,
  HelpCircle,
  Search,
} from "lucide-react";

import { NavMain } from "@/components/nav-main";
import { NavSecondary } from "@/components/nav-secondary";
import { NavUser } from "@/components/nav-user";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

type AppSidebarProps = React.ComponentProps<typeof Sidebar> & {
  user?: {
    name?: string;
    email?: string;
    avatar?: string;
  };
  dict: {
    dashboard: string;
    users: string;
    settings: string;
    help: string;
    search: string;
    signOut: string;
    theme: {
      light: string;
      dark: string;
      system: string;
    };
  };
  lang: string;
};

export function AppSidebar({ user, dict, lang, ...props }: AppSidebarProps) {
  const navMain = [
    {
      title: dict.dashboard,
      url: "",
      icon: LayoutDashboard,
    },
    {
      title: dict.users,
      url: "/users",
      icon: Users,
    },
  ];

  const navSecondary = [
    {
      title: dict.settings,
      url: "/settings",
      icon: Settings,
    },
    {
      title: dict.help,
      url: "/help",
      icon: HelpCircle,
    },
    {
      title: dict.search,
      url: "/search",
      icon: Search,
    },
  ];

  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              className="data-[slot=sidebar-menu-button]:!p-1.5"
            >
              <a href="#">
                <span className="text-base font-semibold">Cockpit</span>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={navMain} lang={lang} />
        <NavSecondary items={navSecondary} lang={lang} className="mt-auto" />
      </SidebarContent>
      {user && (
        <SidebarFooter>
          <NavUser
            user={user}
            dict={{
              signOut: dict.signOut,
              theme: dict.theme,
            }}
            lang={lang}
          />
        </SidebarFooter>
      )}
    </Sidebar>
  );
}
