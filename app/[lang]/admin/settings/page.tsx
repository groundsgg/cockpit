import { redirect } from "next/navigation";
import { verifySession, getUser } from "@/lib/dal";
import { getDictionary } from "../../dictionaries";
import { validateLocale } from "@/lib/locale";
import { isAdmin } from "@/lib/access-control";
import { RestrictedContent } from "@/components/restricted-content";
import { AdminSettingsTabs } from "@/components/admin-settings-tabs";

export default async function AdminSettingsPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const lang = validateLocale((await params).lang);
  const dict = await getDictionary(lang);
  const session = await verifySession();

  if (!session) {
    redirect(`/${lang}/login`);
  }

  const user = await getUser();
  if (!isAdmin(user)) {
    redirect(`/${lang}`);
  }

  return (
    <RestrictedContent lang={lang}>
      <>
        <div className="px-4 lg:px-6">
          <AdminSettingsTabs
            dict={{
              common: {
                usersTab: dict.common.usersTab,
                permissionsTab: dict.common.permissionsTab,
                rolesTab: dict.common.rolesTab,
              },
              userManagement: dict.userManagement,
              rolePermissionManagement: dict.rolePermissionManagement,
              roleManagement: dict.roleManagement,
            }}
            lang={lang}
          />
        </div>
      </>
    </RestrictedContent>
  );
}
