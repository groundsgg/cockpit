"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { LogIn } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { LocaleToggle } from "@/components/locale-toggle";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { LoadingButton } from "@/components/ui/loading-button";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { useDict, useLocale } from "@/lib/i18n/context";

type LoginDict = {
  title: string;
  subtitle: string;
  button: string;
  dashboardTitle: string;
  administrationSubtitle: string;
  emailLabel: string;
  passwordLabel: string;
  signInButton: string;
  signInWith: string;
  groundsIdentity: string;
  emailRequired: string;
  passwordRequired: string;
  invalidCredentials: string;
  error: string;
};

export function LoginPageClient() {
  const router = useRouter();
  const dict = useDict<{ login: LoginDict }>().login;
  const locale = useLocale();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const result = await authClient.signIn.email({
        email,
        password,
      });

      if (result.error) {
        setError(result.error.message || dict.invalidCredentials);
      } else {
        // Redirect to home page on success
        router.push(`/${locale}`);
        router.refresh();
      }
    } catch (err) {
      setError(dict.error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOidcSignIn = async () => {
    const providerId = process.env.NEXT_PUBLIC_OIDC_PROVIDER_ID;
    if (!providerId) {
      setError("OIDC provider not configured");
      return;
    }
    await authClient.signIn.oauth2({
      providerId,
      callbackURL: `/${locale}`,
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="absolute top-4 right-4 flex items-center gap-2">
        <LocaleToggle />
        <ThemeToggle />
      </div>
      <div className="w-full max-w-md space-y-8 p-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold tracking-tight">Grounds Cockpit</h1>
          <p className="text-muted-foreground mt-2">
            {dict.administrationSubtitle}
          </p>
        </div>

        <div className="rounded-lg border bg-card p-8">
          <h2 className="text-2xl font-semibold mb-6 text-center">
            {dict.title}
          </h2>

          {process.env.NEXT_PUBLIC_DISABLE_EMAIL_PASSWORD !== "true" && (
            <form onSubmit={handleEmailSignIn} className="space-y-4 mb-6">
              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-medium mb-2"
                >
                  {dict.emailLabel}
                </label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  disabled={isLoading}
                  suppressHydrationWarning
                  className="w-full"
                  placeholder={dict.emailLabel}
                />
              </div>
              <div>
                <label
                  htmlFor="password"
                  className="block text-sm font-medium mb-2"
                >
                  {dict.passwordLabel}
                </label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  disabled={isLoading}
                  suppressHydrationWarning
                  className="w-full"
                  placeholder={dict.passwordLabel}
                />
              </div>
              {error && <Alert variant="destructive" description={error} />}
              <LoadingButton
                type="submit"
                className="w-full"
                isLoading={isLoading}
                loadingText="Signing in..."
              >
                <LogIn className="h-5 w-5" />
                {dict.signInButton}
              </LoadingButton>
            </form>
          )}

          {error &&
            process.env.NEXT_PUBLIC_DISABLE_EMAIL_PASSWORD === "true" && (
              <Alert
                variant="destructive"
                description={error}
                className="mb-6"
              />
            )}

          {process.env.NEXT_PUBLIC_OIDC_PROVIDER_ID && (
            <>
              {process.env.NEXT_PUBLIC_DISABLE_EMAIL_PASSWORD !== "true" && (
                <div className="relative mb-6 mt-6">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-card px-2 text-muted-foreground">
                      {dict.signInWith}
                    </span>
                  </div>
                </div>
              )}

              <Button
                onClick={handleOidcSignIn}
                variant="outline"
                className="w-full"
              >
                <LogIn className="h-5 w-5" />
                {dict.groundsIdentity}
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
