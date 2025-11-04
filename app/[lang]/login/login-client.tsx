"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { LogIn } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { LocaleToggle } from "@/components/locale-toggle";
import { useRouter } from "next/navigation";

type LoginDict = {
  title: string;
  subtitle: string;
  button: string;
  dashboardTitle: string;
  administrationSubtitle: string;
  emailLabel: string;
  passwordLabel: string;
  signInButton: string;
  signInWithEmail: string;
  signInWithGoogle: string;
  signInWithOidc: string;
  emailRequired: string;
  passwordRequired: string;
  invalidCredentials: string;
  error: string;
};

export function LoginPageClient({ dict }: { dict: LoginDict }) {
  const router = useRouter();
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
        const lang = window.location.pathname.split("/")[1] || "en";
        router.push(`/${lang}`);
        router.refresh();
      }
    } catch (err) {
      setError(dict.error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    await authClient.signIn.social({
      provider: "google",
    });
  };

  const handleOidcSignIn = async () => {
    const providerId = process.env.NEXT_PUBLIC_OIDC_PROVIDER_ID;
    if (!providerId) {
      setError("OIDC provider not configured");
      return;
    }
    const lang = window.location.pathname.split("/")[1] || "en";
    await authClient.signIn.oauth2({
      providerId,
      callbackURL: `/${lang}`,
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

          <form onSubmit={handleEmailSignIn} className="space-y-4 mb-6">
            <div>
              <label htmlFor="email" className="block text-sm font-medium mb-2">
                {dict.emailLabel}
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={isLoading}
                suppressHydrationWarning
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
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
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={isLoading}
                suppressHydrationWarning
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                placeholder={dict.passwordLabel}
              />
            </div>
            {error && (
              <div className="text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-md p-3">
                {error}
              </div>
            )}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-3 rounded-md bg-primary px-4 py-3 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <LogIn className="h-5 w-5" />
              {isLoading ? "Signing in..." : dict.signInButton}
            </button>
          </form>

          <div className="relative mb-6">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-card px-2 text-muted-foreground">
                {dict.signInWithGoogle}
              </span>
            </div>
          </div>

          <button
            onClick={handleGoogleSignIn}
            className="w-full flex items-center justify-center gap-3 rounded-md border border-input bg-background px-4 py-3 text-sm font-medium hover:bg-accent hover:text-accent-foreground transition-colors"
          >
            <LogIn className="h-5 w-5" />
            {dict.button}
          </button>

          {process.env.NEXT_PUBLIC_OIDC_PROVIDER_ID && (
            <>
              <div className="relative mb-6 mt-6">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-card px-2 text-muted-foreground">
                    {dict.signInWithOidc}
                  </span>
                </div>
              </div>

              <button
                onClick={handleOidcSignIn}
                className="w-full flex items-center justify-center gap-3 rounded-md border border-input bg-background px-4 py-3 text-sm font-medium hover:bg-accent hover:text-accent-foreground transition-colors"
              >
                <LogIn className="h-5 w-5" />
                {dict.signInWithOidc}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
