import "server-only";
import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";

export type Role = {
  id: string;
  displayName: string | null;
  badgeColor: string;
  createdAt: Date;
  updatedAt: Date;
};

/**
 * Default badge color for new roles
 */
const DEFAULT_BADGE_COLOR =
  "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200";

/**
 * Get role by ID
 */
export async function getRoleById(id: string): Promise<Role | null> {
  try {
    const role = await prisma.role.findUnique({
      where: { id: id.toLowerCase() },
    });
    return role;
  } catch (error) {
    logger.error("Error fetching role by ID", error, {
      context: "getRoleById",
      roleId: id,
    });
    return null;
  }
}

/**
 * Get all roles
 */
export async function getAllRoles(): Promise<Role[]> {
  try {
    const roles = await prisma.role.findMany({
      orderBy: { id: "asc" },
    });
    return roles;
  } catch (error) {
    logger.error("Error fetching all roles", error, {
      context: "getAllRoles",
    });
    return [];
  }
}

/**
 * Create a new role
 */
export async function createRole(
  id: string,
  displayName?: string,
  badgeColor?: string
): Promise<Role | null> {
  try {
    const normalizedId = id.toLowerCase();
    const role = await prisma.role.create({
      data: {
        id: normalizedId,
        displayName: displayName || null,
        badgeColor: badgeColor || DEFAULT_BADGE_COLOR,
      },
    });
    logger.info(`Created role: ${normalizedId}`, {
      context: "createRole",
      roleId: normalizedId,
    });
    return role;
  } catch (error) {
    logger.error("Error creating role", error, {
      context: "createRole",
      roleId: id,
    });
    return null;
  }
}

/**
 * Update an existing role
 */
export async function updateRole(
  id: string,
  displayName?: string,
  badgeColor?: string
): Promise<Role | null> {
  try {
    const normalizedId = id.toLowerCase();
    const updateData: {
      displayName?: string | null;
      badgeColor?: string;
    } = {};

    if (displayName !== undefined) {
      updateData.displayName = displayName || null;
    }
    if (badgeColor !== undefined) {
      updateData.badgeColor = badgeColor;
    }

    const role = await prisma.role.update({
      where: { id: normalizedId },
      data: updateData,
    });
    logger.info(`Updated role: ${normalizedId}`, {
      context: "updateRole",
      roleId: normalizedId,
    });
    return role;
  } catch (error) {
    logger.error("Error updating role", error, {
      context: "updateRole",
      roleId: id,
    });
    return null;
  }
}

/**
 * Delete a role (with safety checks)
 */
export async function deleteRole(id: string): Promise<boolean> {
  try {
    const normalizedId = id.toLowerCase();

    // Check if role is in use by any users
    const usersWithRole = await prisma.user.count({
      where: { role: normalizedId },
    });

    if (usersWithRole > 0) {
      logger.warn(
        `Cannot delete role ${normalizedId}: ${usersWithRole} users have this role`,
        {
          context: "deleteRole",
          roleId: normalizedId,
          userCount: usersWithRole,
        }
      );
      return false;
    }

    // Check if role has permissions assigned
    const permissionsCount = await prisma.rolePermission.count({
      where: { role: normalizedId },
    });

    if (permissionsCount > 0) {
      logger.warn(
        `Cannot delete role ${normalizedId}: ${permissionsCount} permissions assigned`,
        {
          context: "deleteRole",
          roleId: normalizedId,
          permissionCount: permissionsCount,
        }
      );
      return false;
    }

    await prisma.role.delete({
      where: { id: normalizedId },
    });
    logger.info(`Deleted role: ${normalizedId}`, {
      context: "deleteRole",
      roleId: normalizedId,
    });
    return true;
  } catch (error) {
    logger.error("Error deleting role", error, {
      context: "deleteRole",
      roleId: id,
    });
    return false;
  }
}

/**
 * Get role or create with defaults if it doesn't exist
 */
export async function getOrCreateRole(id: string): Promise<Role> {
  const normalizedId = id.toLowerCase();
  let role = await getRoleById(normalizedId);

  if (!role) {
    logger.info(`Role ${normalizedId} not found, creating with defaults`, {
      context: "getOrCreateRole",
      roleId: normalizedId,
    });
    role = await createRole(normalizedId);
    if (!role) {
      throw new Error(`Failed to create role: ${normalizedId}`);
    }
  }

  return role;
}

/**
 * Get role badge properties (color classes and display name)
 * Returns colorClasses (can be Tailwind classes or hex: prefix for custom colors) and displayName
 */
export async function getRoleBadgeProps(
  roleId: string | null | undefined
): Promise<{
  colorClasses: string;
  displayName: string;
}> {
  if (!roleId) {
    return {
      colorClasses: DEFAULT_BADGE_COLOR,
      displayName: "User",
    };
  }

  const role = await getRoleById(roleId);
  if (!role) {
    // Fallback: capitalize role ID
    const displayName = roleId.charAt(0).toUpperCase() + roleId.slice(1);
    return {
      colorClasses: DEFAULT_BADGE_COLOR,
      displayName,
    };
  }

  return {
    colorClasses: role.badgeColor, // Can be Tailwind classes or "hex:#RRGGBB" format
    displayName:
      role.displayName || role.id.charAt(0).toUpperCase() + role.id.slice(1),
  };
}
