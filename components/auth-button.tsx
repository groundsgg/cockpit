"use client";

import { authClient } from "@/lib/auth-client";
import { LogOut } from "lucide-react";
import { useParams } from "next/navigation";

type AuthButtonProps = {
  signOutText?: string;
};

export function AuthButton({ signOutText = "Sign Out" }: AuthButtonProps) {
  const params = useParams();
  const lang = (params.lang as string) || "en";

  const handleSignOut = async () => {
    await authClient.signOut();
    window.location.href = `/${lang}/login`;
  };

  return (
    <button
      onClick={handleSignOut}
      className="flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium hover:bg-accent transition-colors"
    >
      <LogOut className="h-4 w-4" />
      {signOutText}
    </button>
  );
}
