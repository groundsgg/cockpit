import type { CSSProperties, ReactNode } from "react";
import { AppHeader } from "@/components/app-header";
import { AppSidebar } from "@/components/app-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { PermissionsProvider } from "@/lib/permissions-client";
import { getUserPermissions } from "@/lib/access-control";
import type { User, CommonDict } from "@/types";

const sidebarStyles: CSSProperties & Record<`--${string}`, string> = {
  "--sidebar-width": "16rem",
  "--header-height": "4rem",
};

type SidebarWrapperProps = {
  children: ReactNode;
  user?: User;
  dict: CommonDict;
  fullDict?: {
    activity?: { title: string };
    support?: {
      tickets?: { title: string };
      faq?: { title: string };
      documentation?: { title: string };
      contact?: { title: string };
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

export async function SidebarWrapper({
  children,
  user,
  dict,
  fullDict,
  lang,
}: SidebarWrapperProps) {
  // Only show sidebar if user is authenticated
  if (!user) {
    return <>{children}</>;
  }

  const permissions = await getUserPermissions(user);

  return (
    <PermissionsProvider initialPermissions={permissions}>
      <SidebarProvider
        style={sidebarStyles}
      >
        <AppSidebar
          user={user}
          dict={dict}
          fullDict={fullDict}
          lang={lang}
          variant="inset"
        />
        <SidebarInset>
          <AppHeader dict={dict} fullDict={fullDict} lang={lang} />
          <div className="flex flex-1 flex-col">
            <div className="flex flex-1 flex-col gap-2">
              <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
                {children}
              </div>
            </div>
          </div>
        </SidebarInset>
      </SidebarProvider>
    </PermissionsProvider>
  );
}
