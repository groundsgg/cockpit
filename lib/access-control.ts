import "server-only";
import type { User } from "@/types";
import { Permission } from "@/lib/permissions";
import { getPermissionsForRole } from "@/lib/permissions-dal";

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

/**
 * Check if user has a specific permission
 */
export async function hasPermission(
  user: User | null | undefined,
  permission: Permission
): Promise<boolean> {
  if (!user || !user.role) {
    return false;
  }
  const userPermissions = await getPermissionsForRole(user.role);
  return userPermissions.includes(permission);
}

/**
 * Check if user has any of the specified permissions
 */
export async function hasAnyPermission(
  user: User | null | undefined,
  permissions: Permission[]
): Promise<boolean> {
  if (!user || !user.role || permissions.length === 0) {
    return false;
  }
  const userPermissions = await getPermissionsForRole(user.role);
  return permissions.some((perm) => userPermissions.includes(perm));
}

/**
 * Get all permissions for a user based on their role
 */
export async function getUserPermissions(
  user: User | null | undefined
): Promise<Permission[]> {
  if (!user || !user.role) {
    return [];
  }
  return await getPermissionsForRole(user.role);
}
