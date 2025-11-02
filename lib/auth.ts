import "server-only";
import { betterAuth } from "better-auth";
import { Pool } from "pg";
import { DEFAULT_BASE_URL } from "@/constants/app";
import {
  SESSION_EXPIRY,
  SESSION_UPDATE_AGE,
  COOKIE_CACHE_MAX_AGE,
} from "@/constants/time";

export const auth = betterAuth({
  baseURL:
    process.env.BETTER_AUTH_URL ||
    process.env.NEXT_PUBLIC_BETTER_AUTH_URL ||
    DEFAULT_BASE_URL,
  secret: process.env.BETTER_AUTH_SECRET || "",
  database: process.env.DATABASE_URL
    ? new Pool({
        connectionString: process.env.DATABASE_URL,
      })
    : undefined,
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
    },
  },
  session: {
    expiresIn: SESSION_EXPIRY,
    updateAge: SESSION_UPDATE_AGE,
    cookieCache: {
      enabled: true,
      maxAge: COOKIE_CACHE_MAX_AGE,
    },
  },
});
