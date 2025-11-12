import { redirect } from "next/navigation";
import { verifySession, getUser } from "@/lib/dal";
import { validateLocale } from "@/lib/locale";
import { isAdmin } from "@/lib/access-control";

export default async function AdminPermissionsPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const lang = validateLocale((await params).lang);
  const session = await verifySession();

  if (!session) {
    redirect(`/${lang}/login`);
  }

  const user = await getUser();
  if (!isAdmin(user)) {
    redirect(`/${lang}`);
  }

  // Redirect to Admin Settings with permissions tab active
  redirect(`/${lang}/admin/settings?tab=permissions`);
}
