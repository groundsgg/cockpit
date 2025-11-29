import { Permission } from "@/lib/permissions";

export interface PermissionData {
  id: string;
  name: string;
  description: string | null;
}

export interface RolePermission {
  role: string;
  permission: Permission;
}

export interface Role {
  id: string;
  displayName: string | null;
  badgeColor: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface RolePermissionDictionary {
  title: string;
  description: string;
  role: string;
  permission: string;
  descriptionLabel: string;
  save: string;
  cancel: string;
  loading: string;
  error: string;
  success: string;
  selectRole: string;
  noPermissions: string;
  admin: string;
  user: string;
  guest: string;
  supporter: string;
  availablePermissions: string;
  assignedPermissions: string;
  selectRoleFirst: string;
  dragToAssign: string;
  dragToRemove: string;
  searchAvailablePermissions: string;
  searchAssignedPermissions: string;
}

export interface RolePermissionManagementProps {
  dict: {
    rolePermissionManagement: RolePermissionDictionary;
  };
}
