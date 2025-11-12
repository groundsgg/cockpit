"use client";

import { createAuthClient } from "better-auth/react";
import { adminClient } from "better-auth/client/plugins";
import { genericOAuthClient } from "better-auth/client/plugins";
import { DEFAULT_BASE_URL } from "@/constants/app";

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_BETTER_AUTH_URL || DEFAULT_BASE_URL,
  plugins: [adminClient(), genericOAuthClient()],
});

export const { signIn, signOut, useSession } = authClient;
