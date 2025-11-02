"use client";

import { authClient } from "@/lib/auth-client";
import { LogIn } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";

export default function LoginPage() {
  const handleGoogleSignIn = async () => {
    await authClient.signIn.social({
      provider: "google",
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>
      <div className="w-full max-w-md space-y-8 p-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold tracking-tight">
            Cockpit Dashboard
          </h1>
          <p className="text-muted-foreground mt-2">
            Administration für grounds.gg
          </p>
        </div>

        <div className="rounded-lg border bg-card p-8">
          <h2 className="text-2xl font-semibold mb-4 text-center">Anmelden</h2>
          <p className="text-muted-foreground mb-6 text-center">
            Melden Sie sich mit Ihrem Google-Konto an
          </p>

          <button
            onClick={handleGoogleSignIn}
            className="w-full flex items-center justify-center gap-3 rounded-md bg-primary px-4 py-3 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            <LogIn className="h-5 w-5" />
            Mit Google anmelden
          </button>
        </div>
      </div>
    </div>
  );
}
