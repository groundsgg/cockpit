import "server-only";
import { cache } from "react";
import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";
import {
  Permission,
  getAllPermissions,
  isValidPermission,
} from "@/lib/permissions";
import { randomBytes } from "crypto";
import {
  getCachedPermissionsForRole,
  cachePermissionsForRole,
  invalidateRolePermissionsCache,
} from "@/lib/permissions-cache";

/**
 * Initialize permissions in the database from the enum
 * This should be called once during setup/migration
 */
export async function initializePermissions(): Promise<void> {
  try {
    const permissions = getAllPermissions();

    for (const perm of permissions) {
      try {
        // Check if permission already exists
        const existing = await prisma.permission.findUnique({
          where: {
            name: perm.name,
          },
        });

        if (!existing) {
          // Generate a unique ID for the permission
          const id = randomBytes(16).toString("hex");
          await prisma.permission.create({
            data: {
              id,
              name: perm.name,
              description: perm.description,
            },
          });
          logger.info(`Created permission: ${perm.name}`, {
            context: "initializePermissions",
          });
        }
      } catch (permError) {
        // Log but continue with other permissions
        logger.warn(`Failed to initialize permission ${perm.name}`, {
          context: "initializePermissions",
          error: permError,
          permission: perm.name,
        });
      }
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    // Check if it's a table doesn't exist error
    if (
      errorMessage.includes("does not exist") ||
      errorMessage.includes("relation") ||
      errorMessage.includes("table")
    ) {
      logger.warn(
        "Permission table does not exist yet. Please run the database migration first.",
        {
          context: "initializePermissions",
          error: errorMessage,
        }
      );
      // Don't throw - allow the system to continue
      return;
    }
    logger.error("Failed to initialize permissions", error, {
      context: "initializePermissions",
      errorMessage,
    });
    // Don't throw - allow the system to continue even if initialization fails
  }
}

/**
 * Get all permissions from the database
 */
export async function getAllPermissionsFromDb(): Promise<
  Array<{ id: string; name: string; description: string | null }>
> {
  try {
    const permissions = await prisma.permission.findMany();

    // If no permissions found, try to initialize them
    if (!permissions || permissions.length === 0) {
      logger.info(
        "No permissions found in database, attempting initialization",
        {
          context: "getAllPermissionsFromDb",
        }
      );
      await initializePermissions();
      // Try again after initialization
      const retryPermissions = await prisma.permission.findMany();
      return retryPermissions.map((p) => ({
        id: p.id,
        name: p.name,
        description: p.description,
      }));
    }

    return permissions.map((p) => ({
      id: p.id,
      name: p.name,
      description: p.description,
    }));
  } catch (error) {
    logger.error("Failed to get all permissions", error, {
      context: "getAllPermissionsFromDb",
      errorMessage: error instanceof Error ? error.message : String(error),
    });
    // Return empty array instead of throwing to allow UI to render
    return [];
  }
}

/**
 * Get permission ID by name
 */
export async function getPermissionIdByName(
  permissionName: string
): Promise<string | null> {
  try {
    const permission = await prisma.permission.findUnique({
      where: {
        name: permissionName,
      },
    });

    return permission?.id || null;
  } catch (error) {
    logger.error("Failed to get permission ID", error, {
      context: "getPermissionIdByName",
      permissionName,
    });
    return null;
  }
}

/**
 * Internal function to fetch permissions from database
 * This is wrapped with caching layers
 */
async function fetchPermissionsForRoleFromDb(
  role: string
): Promise<Permission[]> {
  try {
    const rolePermissions = await prisma.rolePermission.findMany({
      where: {
        role,
      },
      include: {
        permission: true,
      },
    });

    if (!rolePermissions || rolePermissions.length === 0) {
      return [];
    }

    const permissions: Permission[] = [];
    for (const rp of rolePermissions) {
      const permName = rp.permission.name;
      if (isValidPermission(permName)) {
        permissions.push(permName);
      }
    }

    return permissions;
  } catch (error) {
    logger.error("Failed to get permissions for role", error, {
      context: "fetchPermissionsForRoleFromDb",
      role,
    });
    return [];
  }
}

/**
 * Get all permissions for a specific role
 * Uses two-level caching:
 * 1. React cache() for request-level deduplication
 * 2. In-memory LRU cache for cross-request caching
 */
export const getPermissionsForRole = cache(
  async (role: string): Promise<Permission[]> => {
    // Check in-memory cache first
    const cached = getCachedPermissionsForRole(role);
    if (cached !== null) {
      return cached;
    }

    // Fetch from database
    const permissions = await fetchPermissionsForRoleFromDb(role);

    // Cache the result
    cachePermissionsForRole(role, permissions);

    return permissions;
  }
);

/**
 * Get all roles that have a specific permission
 */
export async function getRolesForPermission(
  permission: Permission
): Promise<string[]> {
  try {
    const permissionId = await getPermissionIdByName(permission);
    if (!permissionId) {
      return [];
    }

    const rolePermissions = await prisma.rolePermission.findMany({
      where: {
        permissionId,
      },
    });

    if (!rolePermissions || rolePermissions.length === 0) {
      return [];
    }

    return rolePermissions.map((rp) => rp.role);
  } catch (error) {
    logger.error("Failed to get roles for permission", error, {
      context: "getRolesForPermission",
      permission,
    });
    return [];
  }
}

/**
 * Assign a permission to a role
 */
export async function assignPermissionToRole(
  role: string,
  permission: Permission
): Promise<boolean> {
  try {
    const permissionId = await getPermissionIdByName(permission);
    if (!permissionId) {
      logger.error("Permission not found", {
        context: "assignPermissionToRole",
        permission,
      });
      return false;
    }

    // Check if assignment already exists
    const existing = await prisma.rolePermission.findUnique({
      where: {
        role_permissionId: {
          role,
          permissionId,
        },
      },
    });

    if (existing) {
      // Already assigned
      return true;
    }

    // Create the assignment
    await prisma.rolePermission.create({
      data: {
        role,
        permissionId,
      },
    });

    // Invalidate cache for this role
    invalidateRolePermissionsCache(role);

    logger.info("Permission assigned to role", {
      context: "assignPermissionToRole",
      role,
      permission,
    });
    return true;
  } catch (error) {
    logger.error("Failed to assign permission to role", error, {
      context: "assignPermissionToRole",
      role,
      permission,
    });
    return false;
  }
}

/**
 * Remove a permission from a role
 */
export async function removePermissionFromRole(
  role: string,
  permission: Permission
): Promise<boolean> {
  try {
    const permissionId = await getPermissionIdByName(permission);
    if (!permissionId) {
      return false;
    }

    await prisma.rolePermission.delete({
      where: {
        role_permissionId: {
          role,
          permissionId,
        },
      },
    });

    // Invalidate cache for this role
    invalidateRolePermissionsCache(role);

    logger.info("Permission removed from role", {
      context: "removePermissionFromRole",
      role,
      permission,
    });
    return true;
  } catch (error) {
    logger.error("Failed to remove permission from role", error, {
      context: "removePermissionFromRole",
      role,
      permission,
    });
    return false;
  }
}

/**
 * Get all role-permission assignments
 */
export async function getAllRolePermissions(): Promise<
  Array<{ role: string; permission: Permission }>
> {
  try {
    const rolePermissions = await prisma.rolePermission.findMany({
      include: {
        permission: true,
      },
    });

    if (!rolePermissions || rolePermissions.length === 0) {
      return [];
    }

    const result: Array<{ role: string; permission: Permission }> = [];
    for (const rp of rolePermissions) {
      const permName = rp.permission.name;
      if (isValidPermission(permName)) {
        result.push({
          role: rp.role,
          permission: permName,
        });
      }
    }

    return result;
  } catch (error) {
    logger.error("Failed to get all role permissions", error, {
      context: "getAllRolePermissions",
    });
    return [];
  }
}

/**
 * Initialize admin role with all permissions
 * This function is idempotent and safe to run multiple times
 */
export async function initializeAdminPermissions(): Promise<void> {
  try {
    // First, ensure all permissions exist in the database
    await initializePermissions();

    // Get all available permissions
    const allPermissions = getAllPermissions();
    const adminRole = "admin";

    // Get current admin permissions
    const currentAdminPermissions = await getPermissionsForRole(adminRole);
    const currentAdminPermissionSet = new Set(currentAdminPermissions);

    // Assign any missing permissions to admin role
    let assignedCount = 0;
    for (const perm of allPermissions) {
      if (!currentAdminPermissionSet.has(perm.name)) {
        const success = await assignPermissionToRole(adminRole, perm.name);
        if (success) {
          assignedCount++;
          logger.info(`Assigned permission ${perm.name} to admin role`, {
            context: "initializeAdminPermissions",
          });
        }
      }
    }

    if (assignedCount > 0) {
      logger.info(`Initialized ${assignedCount} permissions for admin role`, {
        context: "initializeAdminPermissions",
        assignedCount,
      });
    } else {
      logger.info("Admin role already has all permissions assigned", {
        context: "initializeAdminPermissions",
      });
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    // Check if it's a table doesn't exist error
    if (
      errorMessage.includes("does not exist") ||
      errorMessage.includes("relation") ||
      errorMessage.includes("table")
    ) {
      logger.warn(
        "Permission tables do not exist yet. Please run the database migration first.",
        {
          context: "initializeAdminPermissions",
          error: errorMessage,
        }
      );
      // Don't throw - allow the system to continue
      return;
    }
    logger.error("Failed to initialize admin permissions", error, {
      context: "initializeAdminPermissions",
      errorMessage,
    });
    // Don't throw - allow the system to continue even if initialization fails
  }
}
