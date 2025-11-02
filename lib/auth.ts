// import "server-only";
import { betterAuth } from "better-auth";
import { admin } from "better-auth/plugins";
import { Pool } from "pg";
import { scrypt, randomBytes } from "crypto";
import { promisify } from "util";
import { DEFAULT_BASE_URL } from "@/constants/app";
import {
  SESSION_EXPIRY,
  SESSION_UPDATE_AGE,
  COOKIE_CACHE_MAX_AGE,
} from "@/constants/time";

const scryptAsync = promisify(scrypt);

/**
 * Hash password using scrypt (Better Auth default)
 * This function is used both by Better Auth and for bootstrap admin creation
 */
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${salt.toString("hex")}:${buf.toString("hex")}`;
}

/**
 * Verify password against hash (Better Auth default)
 * This function is used by Better Auth for password verification
 */
export async function verifyPassword({
  password,
  hash,
}: {
  password: string;
  hash: string;
}): Promise<boolean> {
  const [saltHex, hashHex] = hash.split(":");
  if (!saltHex || !hashHex) {
    return false;
  }
  const salt = Buffer.from(saltHex, "hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return buf.toString("hex") === hashHex;
}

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
  emailAndPassword: {
    enabled: true,
    disableSignUp: true,
    password: {
      hash: hashPassword,
      verify: verifyPassword,
    },
    sendVerificationEmail: async ({
      user,
      url,
      token,
    }: {
      user: { email: string };
      url: string;
      token: string;
    }) => {
      // Placeholder for email verification - implement actual email sending service
      console.log("Verification email would be sent to:", user.email);
      console.log("Verification URL:", url);
      console.log("Verification token:", token);
    },
    sendResetPassword: async ({
      user,
      url,
      token,
    }: {
      user: { email: string };
      url: string;
      token: string;
    }) => {
      // Placeholder for password reset email - implement actual email sending service
      console.log("Password reset email would be sent to:", user.email);
      console.log("Reset URL:", url);
      console.log("Reset token:", token);
    },
  },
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
  plugins: [admin({ defaultRole: "user" })],
});
