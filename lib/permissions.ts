/**
 * Permission enum defining all available permissions in the system
 * Each permission corresponds to a specific feature or page access
 */
export enum Permission {
  // General navigation
  VIEW_DASHBOARD = "VIEW_DASHBOARD",
  VIEW_ACTIVITY = "VIEW_ACTIVITY",

  // Support permissions
  VIEW_TICKETS = "VIEW_TICKETS",
  MANAGE_BANS = "MANAGE_BANS",
  VIEW_USER_LOOKUP = "VIEW_USER_LOOKUP",
  VIEW_AUDIT_LOG = "VIEW_AUDIT_LOG",
  VIEW_SYSTEM_HEALTH = "VIEW_SYSTEM_HEALTH",
  MANAGE_REPORTS = "MANAGE_REPORTS",

  // Game settings permissions
  VIEW_GAME_SETTINGS = "VIEW_GAME_SETTINGS",
  MANAGE_GAME_MODES = "MANAGE_GAME_MODES",
  MANAGE_RULES = "MANAGE_RULES",
  MANAGE_EVENTS = "MANAGE_EVENTS",

  // Admin permissions
  MANAGE_USERS = "MANAGE_USERS",
  MANAGE_PERMISSIONS = "MANAGE_PERMISSIONS",
}

/**
 * Permission metadata including description
 */
export type PermissionMetadata = {
  name: Permission;
  description: string;
};

/**
 * Get all permissions with their metadata
 */
export function getAllPermissions(): PermissionMetadata[] {
  return [
    {
      name: Permission.VIEW_DASHBOARD,
      description: "Access to the dashboard page",
    },
    {
      name: Permission.VIEW_ACTIVITY,
      description: "Access to the activity page",
    },
    {
      name: Permission.VIEW_TICKETS,
      description: "Access to view support tickets",
    },
    {
      name: Permission.MANAGE_BANS,
      description: "Manage user bans and suspensions",
    },
    {
      name: Permission.VIEW_USER_LOOKUP,
      description: "Access to user lookup tool",
    },
    {
      name: Permission.VIEW_AUDIT_LOG,
      description: "Access to audit log",
    },
    {
      name: Permission.VIEW_SYSTEM_HEALTH,
      description: "Access to system health monitoring",
    },
    {
      name: Permission.MANAGE_REPORTS,
      description: "Manage user reports",
    },
    {
      name: Permission.VIEW_GAME_SETTINGS,
      description: "Access to game settings",
    },
    {
      name: Permission.MANAGE_GAME_MODES,
      description: "Manage game modes",
    },
    {
      name: Permission.MANAGE_RULES,
      description: "Manage game rules",
    },
    {
      name: Permission.MANAGE_EVENTS,
      description: "Manage game events",
    },
    {
      name: Permission.MANAGE_USERS,
      description: "Manage users and their roles",
    },
    {
      name: Permission.MANAGE_PERMISSIONS,
      description: "Manage role permissions",
    },
  ];
}

/**
 * Get permission name as string
 */
export function getPermissionName(permission: Permission): string {
  return permission;
}

/**
 * Check if a string is a valid permission
 */
export function isValidPermission(value: string): value is Permission {
  return Object.values(Permission).includes(value as Permission);
}
