"use client";

import { authClient } from "@/lib/auth-client";
import { LogIn } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { LocaleToggle } from "@/components/locale-toggle";

type LoginDict = {
  title: string;
  subtitle: string;
  button: string;
  dashboardTitle: string;
  administrationSubtitle: string;
};

export function LoginPageClient({ dict }: { dict: LoginDict }) {
  const handleGoogleSignIn = async () => {
    await authClient.signIn.social({
      provider: "google",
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
          <h1 className="text-4xl font-bold tracking-tight">
            {dict.dashboardTitle}
          </h1>
          <p className="text-muted-foreground mt-2">
            {dict.administrationSubtitle}
          </p>
        </div>

        <div className="rounded-lg border bg-card p-8">
          <h2 className="text-2xl font-semibold mb-4 text-center">
            {dict.title}
          </h2>
          <p className="text-muted-foreground mb-6 text-center">
            {dict.subtitle}
          </p>

          <button
            onClick={handleGoogleSignIn}
            className="w-full flex items-center justify-center gap-3 rounded-md bg-primary px-4 py-3 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            <LogIn className="h-5 w-5" />
            {dict.button}
          </button>
        </div>
      </div>
    </div>
  );
}
