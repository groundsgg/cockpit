import { LoginPageClient } from "./login-client";
import { getDictionary } from "../dictionaries";
import type { Locale } from "../dictionaries";

export default async function LoginPage({
  params,
}: {
  params: Promise<{ lang: Locale }>;
}) {
  const { lang } = await params;
  const dict = await getDictionary(lang);
  return <LoginPageClient dict={dict.login} />;
}
