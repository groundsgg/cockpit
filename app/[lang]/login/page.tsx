import { LoginPageClient } from "./login-client";
import { getDictionary } from "../dictionaries";
import { validateLocale } from "@/lib/locale";

export default async function LoginPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const lang = validateLocale((await params).lang);
  const dict = await getDictionary(lang);
  return <LoginPageClient dict={dict.login} />;
}
