import { LoginPageClient } from "./login-client";
import { validateLocale } from "@/lib/locale";

export default async function LoginPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const lang = validateLocale((await params).lang);
  return <LoginPageClient />;
}
