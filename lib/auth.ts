// import "server-only";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { admin } from "better-auth/plugins";
import { genericOAuth } from "better-auth/plugins";
import { scrypt, randomBytes } from "crypto";
import { promisify } from "util";
import { DEFAULT_BASE_URL } from "@/constants/app";
import { prisma } from "@/lib/prisma";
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

/**
 * Extract value from nested object using dot notation path
 */
function getNestedValue(obj: any, path: string): any {
  return path.split(".").reduce((current, key) => current?.[key], obj);
}

/**
 * Extract roles from OIDC token/profile
 */
function extractRolesFromToken(profile: any, rolesClaim: string): string[] {
  const roles = getNestedValue(profile, rolesClaim);
  if (Array.isArray(roles)) {
    return roles.filter((r) => typeof r === "string");
  }
  if (typeof roles === "string") {
    return [roles];
  }
  return [];
}

/**
 * Map OIDC role to cockpit role
 */
function mapOidcRoleToCockpitRole(
  oidcRole: string,
  roleMapping: Record<string, string>
): string {
  const normalizedOidcRole = oidcRole.toLowerCase();
  const normalizedMapping: Record<string, string> = {};
  for (const [key, value] of Object.entries(roleMapping)) {
    normalizedMapping[key.toLowerCase()] = value;
  }
  return (
    normalizedMapping[normalizedOidcRole] ||
    normalizedMapping[oidcRole] ||
    oidcRole.toLowerCase()
  );
}

/**
 * Determine cockpit role from OIDC token
 * OIDC users always get roles from token - never defaults to "guest"
 * Prioritizes admin role if present, otherwise uses first valid role or defaults to "user"
 */
function determineCockpitRole(
  oidcRoles: string[],
  roleMapping: Record<string, string>
): string {
  if (oidcRoles.length === 0) {
    return "user";
  }
  const mappedRoles = oidcRoles.map((role) =>
    mapOidcRoleToCockpitRole(role, roleMapping)
  );
  if (mappedRoles.includes("admin")) {
    return "admin";
  }
  if (mappedRoles.includes("user")) {
    return "user";
  }
  return mappedRoles[0] || "user";
}

/**
 * Get OIDC configuration from environment variables
 */
function getOidcConfig() {
  const providerId = process.env.OIDC_PROVIDER_ID;
  const clientId = process.env.OIDC_CLIENT_ID;
  const clientSecret = process.env.OIDC_CLIENT_SECRET;
  const discoveryUrl = process.env.OIDC_DISCOVERY_URL;
  if (!providerId || !clientId || !clientSecret || !discoveryUrl) {
    return null;
  }
  if (discoveryUrl.trim() === "") {
    return null;
  }
  try {
    const url = new URL(discoveryUrl);
    if (url.protocol !== "https:") {
      console.error("[Better Auth] OIDC_DISCOVERY_URL must use HTTPS protocol");
      return null;
    }
  } catch (error) {
    console.error(
      "[Better Auth] OIDC_DISCOVERY_URL is not a valid URL:",
      discoveryUrl
    );
    return null;
  }
  const scopes = process.env.OIDC_SCOPES?.split(",").map((s) => s.trim()) || [
    "openid",
    "profile",
    "email",
  ];
  const rolesClaim = process.env.OIDC_ROLES_CLAIM || "roles";
  const roleMappingJson = process.env.OIDC_ROLE_MAPPING;
  const roleMapping: Record<string, string> = roleMappingJson
    ? JSON.parse(roleMappingJson)
    : {};
  return {
    providerId,
    clientId,
    clientSecret,
    discoveryUrl,
    scopes,
    rolesClaim,
    roleMapping,
  };
}

export const auth = betterAuth({
  baseURL:
    process.env.BETTER_AUTH_URL ||
    process.env.NEXT_PUBLIC_BETTER_AUTH_URL ||
    DEFAULT_BASE_URL,
  secret: process.env.BETTER_AUTH_SECRET || "",
  database: process.env.DATABASE_URL
    ? prismaAdapter(prisma, {
        provider: "postgresql",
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
  plugins: [
    admin({ defaultRole: "guest" }),
    ...(function () {
      const oidcConfig = getOidcConfig();
      if (!oidcConfig) {
        return [];
      }
      return [
        genericOAuth({
          config: [
            {
              providerId: oidcConfig.providerId,
              clientId: oidcConfig.clientId,
              clientSecret: oidcConfig.clientSecret,
              discoveryUrl: oidcConfig.discoveryUrl,
              scopes: oidcConfig.scopes,
              overrideUserInfo: true,
              mapProfileToUser: async (profile) => {
                const oidcRoles = extractRolesFromToken(
                  profile,
                  oidcConfig.rolesClaim
                );
                const cockpitRole = determineCockpitRole(
                  oidcRoles,
                  oidcConfig.roleMapping
                );
                return {
                  role: cockpitRole,
                };
              },
            },
          ],
        }),
      ];
    })(),
  ],
});
