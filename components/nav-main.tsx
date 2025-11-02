"use client";

import { LayoutDashboard, Users, Settings, Activity } from "lucide-react";
import Link from "next/link";
import { useParams, usePathname } from "next/navigation";
import type { Icon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

type NavItem = {
  title: string;
  url: string;
  icon?: Icon;
};

export function NavMain({ items, lang }: { items: NavItem[]; lang: string }) {
  const pathname = usePathname();

  const isActive = (url: string) => {
    const fullUrl = `/${lang}${url}`;
    return pathname === fullUrl || pathname?.startsWith(fullUrl + "/");
  };

  return (
    <SidebarGroup>
      <SidebarGroupContent className="flex flex-col gap-2">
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
      </SidebarGroupContent>
    </SidebarGroup>
  );
}
