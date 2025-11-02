"use client";

import { AppHeader } from "@/components/app-header";
import { AppSidebar } from "@/components/app-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";

type SidebarWrapperProps = {
  children: React.ReactNode;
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

export function SidebarWrapper({
  children,
  user,
  dict,
  lang,
}: SidebarWrapperProps) {
  // Only show sidebar if user is authenticated
  if (!user) {
    return <>{children}</>;
  }

  return (
    <SidebarProvider
      style={
        {
          "--sidebar-width": "16rem",
          "--header-height": "4rem",
        } as React.CSSProperties
      }
    >
      <AppSidebar user={user} dict={dict} lang={lang} variant="inset" />
      <SidebarInset>
        <AppHeader dict={dict} lang={lang} />
        <div className="flex flex-1 flex-col">
          <div className="flex flex-1 flex-col gap-2">
            <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
              {children}
            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
