"use client";

import { createAuthClient } from "better-auth/react";
import { DEFAULT_BASE_URL } from "@/constants/app";

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_BETTER_AUTH_URL || DEFAULT_BASE_URL,
});

export const { signIn, signOut, useSession } = authClient;
