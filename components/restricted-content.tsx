import { getUser } from "@/lib/dal";
import { hasAccess } from "@/lib/access-control";
import { getDictionary } from "@/app/[lang]/dictionaries";
import { getLocaleOrDefault } from "@/lib/locale";
import { cookies } from "next/headers";

type RestrictedContentProps = {
  children: React.ReactNode;
  lang?: string;
};

export async function RestrictedContent({
  children,
  lang,
}: RestrictedContentProps) {
  const user = await getUser();

  if (!hasAccess(user)) {
    const cookieStore = await cookies();
    const localeCookie = cookieStore.get("NEXT_LOCALE")?.value || "en";
    const currentLang = getLocaleOrDefault(lang || localeCookie);
    const dict = await getDictionary(currentLang);

    return (
      <div className="px-4 lg:px-6">
        <div className="mt-8 rounded-lg border bg-card p-6 text-center">
          <h2 className="text-2xl font-semibold mb-4">
            {dict.access.restricted}
          </h2>
          <p className="text-muted-foreground">{dict.access.guestMessage}</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
