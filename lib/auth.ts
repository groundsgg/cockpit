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
import { getOrCreateRole } from "@/lib/roles-dal";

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
 * Decode JWT token without verification (only reads claims)
 * JWT format: header.payload.signature
 * We only decode the payload part
 */
function decodeJwtToken(token: string): any | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) {
      return null;
    }
    const payload = parts[1];
    // Base64 URL decode
    const decoded = Buffer.from(payload, "base64url").toString("utf-8");
    return JSON.parse(decoded);
  } catch (error) {
    return null;
  }
}

/**
 * Extract roles from OIDC token claims
 */
function extractRolesFromToken(profile: any, rolesClaim: string): string[] {
  const roles = getNestedValue(profile, rolesClaim);
  if (Array.isArray(roles)) {
    const extractedRoles = roles.filter((r) => typeof r === "string");
    return extractedRoles;
  }
  if (typeof roles === "string") {
    return [roles];
  }
  return [];
}

/**
 * Extract roles from access token JWT
 * Decodes the access token and extracts roles from the specified claim path
 */
async function extractRolesFromAccessToken(
  accessToken: string | null | undefined,
  rolesClaim: string
): Promise<string[]> {
  if (!accessToken) {
    return [];
  }
  const decodedToken = decodeJwtToken(accessToken);
  if (!decodedToken) {
    return [];
  }
  return extractRolesFromToken(decodedToken, rolesClaim);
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
 * OIDC users always get roles from access token claims - never defaults to "guest"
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
  const finalRole = mappedRoles[0] || "user";
  return finalRole;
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
              overrideUserInfo: false,
              getUserInfo: async (tokens) => {
                // Access Token direkt aus tokens extrahieren
                const accessToken = tokens.accessToken;

                // Access Token dekodieren
                const decodedAccessToken = accessToken
                  ? decodeJwtToken(accessToken)
                  : null;

                // Rollen aus Access Token extrahieren
                const roles = decodedAccessToken
                  ? extractRolesFromToken(
                      decodedAccessToken,
                      oidcConfig.rolesClaim
                    )
                  : [];

                // ID Token dekodieren für Standard-Felder (falls vorhanden)
                const idToken = tokens.idToken;
                const decodedIdToken = idToken ? decodeJwtToken(idToken) : null;

                // User-Info zurückgeben mit Rollen
                return {
                  id: decodedIdToken?.sub || decodedAccessToken?.sub,
                  email: decodedIdToken?.email || decodedAccessToken?.email,
                  name: decodedIdToken?.name || decodedAccessToken?.name,
                  emailVerified:
                    decodedIdToken?.email_verified ||
                    decodedAccessToken?.email_verified,
                  // Rollen als Custom-Feld hinzufügen, damit sie in mapProfileToUser verfügbar sind
                  _roles: roles,
                };
              },
              mapProfileToUser: async (profile) => {
                // Email normalisieren (lowercase) und validieren
                const email = profile.email?.toLowerCase();
                if (!email) {
                  throw new Error("Email is required for OIDC authentication");
                }

                // Rollen aus profile extrahieren (wurden in getUserInfo gesetzt)
                let oidcRoles: string[] = [];
                if (profile._roles && Array.isArray(profile._roles)) {
                  oidcRoles = profile._roles;
                } else {
                  // Fallback: Versuche Rollen aus ID Token zu extrahieren
                  oidcRoles = extractRolesFromToken(
                    profile,
                    oidcConfig.rolesClaim
                  );
                }

                // Prüfe, ob bereits ein User mit dieser Email existiert
                const existingUser = await prisma.user.findUnique({
                  where: { email },
                  include: { accounts: true },
                });

                // Bestimme die Cockpit-Rolle
                const cockpitRole = determineCockpitRole(
                  oidcRoles,
                  oidcConfig.roleMapping
                );

                // Stelle sicher, dass die Rolle in der Datenbank existiert
                try {
                  await getOrCreateRole(cockpitRole);
                } catch (err) {
                  // Role creation failed, continue anyway
                }

                if (existingUser) {
                  // Prüfe, ob User bereits ein OIDC-Account für diesen Provider hat
                  const hasOidcAccount = existingUser.accounts.some(
                    (acc: { providerId: string }) =>
                      acc.providerId === oidcConfig.providerId
                  );

                  if (hasOidcAccount) {
                    // Bestehendes OIDC-Account: Setze Rolle direkt in DB, falls sie überschrieben wurde
                    // Setze Rolle direkt in DB, um sicherzustellen, dass sie nicht überschrieben wird
                    await prisma.user
                      .update({
                        where: { id: existingUser.id },
                        data: { role: cockpitRole },
                      })
                      .catch(() => {
                        // Error updating role, continue anyway
                      });
                    const returnValue = {
                      role: cockpitRole,
                    } as any;
                    return returnValue;
                  } else {
                    // Erstmaliges OIDC-Account Linking: Setze Rolle direkt in DB
                    // Setze Rolle direkt in DB, um sicherzustellen, dass sie nicht überschrieben wird
                    await prisma.user
                      .update({
                        where: { id: existingUser.id },
                        data: { role: cockpitRole },
                      })
                      .catch(() => {
                        // Error updating role, continue anyway
                      });
                    const returnValue = {
                      role: cockpitRole,
                    } as any;
                    return returnValue;
                  }
                } else {
                  // Neuer User: Verwende OIDC-Rollen
                  const returnValue = {
                    role: cockpitRole,
                  } as any;
                  // Für neue User wird die Rolle von Better Auth gesetzt, aber wir fügen einen Post-Processing-Schritt hinzu
                  // Der User wird nach dem Erstellen aktualisiert, falls die Rolle überschrieben wurde
                  setTimeout(async () => {
                    try {
                      const createdUser = await prisma.user.findUnique({
                        where: { email },
                      });
                      if (createdUser && createdUser.role !== cockpitRole) {
                        await prisma.user.update({
                          where: { id: createdUser.id },
                          data: { role: cockpitRole },
                        });
                      }
                    } catch (err) {
                      // Error in post-processing, continue anyway
                    }
                  }, 1000);
                  return returnValue;
                }
              },
            },
          ],
        }),
      ];
    })(),
  ],
});
