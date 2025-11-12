import { redirect } from "next/navigation";
import { verifySession } from "@/lib/dal";
import { getDictionary } from "../dictionaries";
import { validateLocale } from "@/lib/locale";
import { RestrictedContent } from "@/components/restricted-content";

export default async function ActivityPage({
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

  return (
    <RestrictedContent lang={lang}>
      <>
        <div className="px-4 lg:px-6">
          <div>
            <h1 className="text-4xl font-bold tracking-tight">
              {dict.activity.title}
            </h1>
            <p className="text-muted-foreground mt-2">
              {dict.activity.description}
            </p>
          </div>
        </div>
        <div className="px-4 lg:px-6">
          <div className="mt-8 rounded-lg border bg-card p-6">
            <p className="text-muted-foreground">
              Activity content will be displayed here. This page shows
              role-based activity summaries.
            </p>
          </div>
        </div>
      </>
    </RestrictedContent>
  );
}
