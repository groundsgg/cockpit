import { redirect } from "next/navigation";
import { verifySession, getUser } from "@/lib/dal";
import { getDictionary } from "../../dictionaries";
import { validateLocale } from "@/lib/locale";
import { UserManagement } from "@/components/user-management";
import { isAdmin } from "@/lib/access-control";
import { RestrictedContent } from "@/components/restricted-content";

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
          <div>
            <h1 className="text-4xl font-bold tracking-tight">
              {dict.common.adminSettings}
            </h1>
            <p className="text-muted-foreground mt-2">
              {dict.userManagement.description}
            </p>
          </div>
        </div>
        <div className="px-4 lg:px-6">
          <div className="mt-8 rounded-lg border bg-card p-6">
            <UserManagement dict={{ userManagement: dict.userManagement }} />
          </div>
        </div>
      </>
    </RestrictedContent>
  );
}
