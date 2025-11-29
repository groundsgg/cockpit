"use client";

import { useMemo } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { UserManagement } from "@/components/user-management/user-management-page";
import { RolePermissionManagement } from "@/components/role-permission-management/role-permission-page";
import { RoleManagement } from "@/components/role-management/role-management-page";

type AdminSettingsTabsProps = {
  dict: {
    common: {
      usersTab: string;
      permissionsTab: string;
      rolesTab: string;
    };
    userManagement: any;
    rolePermissionManagement: any;
    roleManagement: any;
  };
  lang: string;
};

export function AdminSettingsTabs({ dict, lang }: AdminSettingsTabsProps) {
  const searchParams = useSearchParams();
  const router = useRouter();

  const activeTab = useMemo(() => {
    const tab = searchParams.get("tab");
    if (tab === "permissions" || tab === "users" || tab === "roles") {
      return tab;
    }
    return "users";
  }, [searchParams]);

  const handleTabChange = (value: string) => {
    const newSearchParams = new URLSearchParams(searchParams.toString());
    if (value === "users") {
      newSearchParams.delete("tab");
    } else {
      newSearchParams.set("tab", value);
    }
    const newUrl = newSearchParams.toString()
      ? `/${lang}/admin/settings?${newSearchParams.toString()}`
      : `/${lang}/admin/settings`;
    router.push(newUrl);
  };

  return (
    <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
      <TabsList className="mb-6">
        <TabsTrigger value="users">{dict.common.usersTab}</TabsTrigger>
        <TabsTrigger value="roles">{dict.common.rolesTab}</TabsTrigger>
        <TabsTrigger value="permissions">
          {dict.common.permissionsTab}
        </TabsTrigger>
      </TabsList>
      <TabsContent value="users">
        <div className="rounded-lg border bg-card p-6">
          <UserManagement dict={{ userManagement: dict.userManagement }} />
        </div>
      </TabsContent>
      <TabsContent value="roles">
        <div className="rounded-lg border bg-card p-6">
          <RoleManagement
            dict={{
              roleManagement: dict.roleManagement,
            }}
          />
        </div>
      </TabsContent>
      <TabsContent value="permissions">
        <div className="rounded-lg border bg-card p-6">
          <RolePermissionManagement
            dict={{
              rolePermissionManagement: dict.rolePermissionManagement,
            }}
          />
        </div>
      </TabsContent>
    </Tabs>
  );
}
