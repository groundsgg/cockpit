import "server-only";
import type { User } from "@/types";

/**
 * Check if user has access (is not a guest)
 * Guest users can login but cannot see any content
 */
export function hasAccess(user: User | null | undefined): boolean {
  if (!user || !user.role) {
    return false;
  }
  return user.role !== "guest";
}

/**
 * Check if user is admin
 */
export function isAdmin(user: User | null | undefined): boolean {
  if (!user) {
    return false;
  }
  return user.role === "admin";
}

/**
 * Check if user is guest
 */
export function isGuest(user: User | null | undefined): boolean {
  if (!user) {
    return false;
  }
  return user.role === "guest";
}
