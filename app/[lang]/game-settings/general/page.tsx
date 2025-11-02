import { redirect } from "next/navigation";
import { verifySession } from "@/lib/dal";
import { getDictionary } from "../../dictionaries";
import { validateLocale } from "@/lib/locale";

export default async function GeneralGameSettingsPage({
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
    <>
      <div className="px-4 lg:px-6">
        <div>
          <h1 className="text-4xl font-bold tracking-tight">
            {dict.gameSettings.general.title}
          </h1>
          <p className="text-muted-foreground mt-2">
            {dict.gameSettings.general.description}
          </p>
        </div>
      </div>
      <div className="px-4 lg:px-6">
        <div className="mt-8 rounded-lg border bg-card p-6">
          <p className="text-muted-foreground">
            General game settings configuration will be displayed here.
          </p>
        </div>
      </div>
    </>
  );
}
