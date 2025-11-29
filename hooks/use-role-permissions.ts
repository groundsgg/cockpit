"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Permission } from "@/lib/permissions";
import {
  PermissionData,
  Role,
  RolePermission,
  RolePermissionDictionary,
} from "@/components/role-permission-management/types";

interface UseRolePermissionsResult {
  permissions: PermissionData[];
  roles: Role[];
  selectedRole: string;
  setSelectedRole: (roleId: string) => void;
  isLoading: boolean;
  isSaving: boolean;
  error: string | null;
  successMessage: string | null;
  availableSearchQuery: string;
  assignedSearchQuery: string;
  setAvailableSearchQuery: (value: string) => void;
  setAssignedSearchQuery: (value: string) => void;
  assignedPermissions: PermissionData[];
  filteredAvailablePermissions: PermissionData[];
  filteredAssignedPermissions: PermissionData[];
  assignPermission: (role: string, permission: Permission) => Promise<void>;
  removePermission: (role: string, permission: Permission) => Promise<void>;
  hasPermission: (role: string, permission: Permission) => boolean;
  getRoleLabel: (roleId: string) => string;
  findPermissionById: (id: string) => PermissionData | null;
  refresh: () => Promise<void>;
}

export function useRolePermissions(
  dict: RolePermissionDictionary
): UseRolePermissionsResult {
  const [permissions, setPermissions] = useState<PermissionData[]>([]);
  const [rolePermissions, setRolePermissions] = useState<RolePermission[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [selectedRole, setSelectedRole] = useState<string>("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [availableSearchQuery, setAvailableSearchQuery] = useState<string>("");
  const [assignedSearchQuery, setAssignedSearchQuery] = useState<string>("");

  const refresh = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [permissionsResponse, rolesResponse] = await Promise.all([
        fetch("/api/admin/permissions"),
        fetch("/api/admin/roles"),
      ]);

      if (!permissionsResponse.ok) {
        throw new Error("Failed to load permissions");
      }
      if (!rolesResponse.ok) {
        throw new Error("Failed to load roles");
      }

      const permissionsData = await permissionsResponse.json();
      const rolesData = await rolesResponse.json();

      setPermissions(permissionsData.permissions || []);
      setRolePermissions(permissionsData.rolePermissions || []);
      setRoles(rolesData.roles || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : dict.error);
    } finally {
      setIsLoading(false);
    }
  }, [dict.error]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => setSuccessMessage(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [successMessage]);

  useEffect(() => {
    setAvailableSearchQuery("");
    setAssignedSearchQuery("");
  }, [selectedRole]);

  const getRoleLabel = useCallback(
    (roleId: string): string => {
      const roleData = roles.find((role) => role.id === roleId);
      if (roleData) {
        return (
          roleData.displayName ||
          roleData.id.charAt(0).toUpperCase() + roleData.id.slice(1)
        );
      }

      switch (roleId) {
        case "admin":
          return dict.admin;
        case "user":
          return dict.user;
        case "guest":
          return dict.guest;
        case "supporter":
          return dict.supporter;
        default:
          return roleId.charAt(0).toUpperCase() + roleId.slice(1);
      }
    },
    [roles, dict]
  );

  const hasPermission = useCallback(
    (roleId: string, permission: Permission): boolean => {
      return rolePermissions.some(
        (rolePermission) =>
          rolePermission.role === roleId &&
          rolePermission.permission === permission
      );
    },
    [rolePermissions]
  );

  const assignPermission = useCallback(
    async (roleId: string, permission: Permission) => {
      if (isSaving || !roleId || roleId === "all") return;
      setIsSaving(true);
      setError(null);
      const previousState = [...rolePermissions];
      try {
        setRolePermissions((prev) => [...prev, { role: roleId, permission }]);
        setSuccessMessage(dict.success);
        const response = await fetch("/api/admin/permissions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ role: roleId, permission }),
        });
        if (!response.ok) {
          throw new Error("Failed to assign permission");
        }
      } catch (err) {
        setRolePermissions(previousState);
        await refresh();
        setError(err instanceof Error ? err.message : dict.error);
      } finally {
        setIsSaving(false);
      }
    },
    [dict.error, dict.success, isSaving, refresh, rolePermissions]
  );

  const removePermission = useCallback(
    async (roleId: string, permission: Permission) => {
      if (isSaving || !roleId) return;
      setIsSaving(true);
      setError(null);
      const previousState = [...rolePermissions];
      try {
        setRolePermissions((prev) =>
          prev.filter(
            (rolePermission) =>
              !(
                rolePermission.role === roleId &&
                rolePermission.permission === permission
              )
          )
        );
        setSuccessMessage(dict.success);
        const response = await fetch("/api/admin/permissions", {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ role: roleId, permission }),
        });
        if (!response.ok) {
          throw new Error("Failed to remove permission");
        }
      } catch (err) {
        setRolePermissions(previousState);
        await refresh();
        setError(err instanceof Error ? err.message : dict.error);
      } finally {
        setIsSaving(false);
      }
    },
    [dict.error, dict.success, isSaving, refresh, rolePermissions]
  );

  const availablePermissions = useMemo(() => {
    if (!selectedRole || selectedRole === "all") {
      return [];
    }
    return permissions.filter((permission) => {
      const permEnum = permission.name as Permission;
      if (!Object.values(Permission).includes(permEnum)) {
        return false;
      }
      return !hasPermission(selectedRole, permEnum);
    });
  }, [permissions, selectedRole, hasPermission]);

  const assignedPermissions = useMemo(() => {
    if (!selectedRole || selectedRole === "all") {
      return [];
    }
    return permissions.filter((permission) => {
      const permEnum = permission.name as Permission;
      if (!Object.values(Permission).includes(permEnum)) {
        return false;
      }
      return hasPermission(selectedRole, permEnum);
    });
  }, [permissions, selectedRole, hasPermission]);

  const filteredAvailablePermissions = useMemo(() => {
    if (!availableSearchQuery.trim()) {
      return availablePermissions;
    }
    const query = availableSearchQuery.toLowerCase();
    return availablePermissions.filter((permission) => {
      const nameMatch = permission.name.toLowerCase().includes(query);
      const descriptionMatch =
        permission.description?.toLowerCase().includes(query) ?? false;
      return nameMatch || descriptionMatch;
    });
  }, [availablePermissions, availableSearchQuery]);

  const filteredAssignedPermissions = useMemo(() => {
    if (!assignedSearchQuery.trim()) {
      return assignedPermissions;
    }
    const query = assignedSearchQuery.toLowerCase();
    return assignedPermissions.filter((permission) => {
      const nameMatch = permission.name.toLowerCase().includes(query);
      const descriptionMatch =
        permission.description?.toLowerCase().includes(query) ?? false;
      return nameMatch || descriptionMatch;
    });
  }, [assignedPermissions, assignedSearchQuery]);

  const findPermissionById = useCallback(
    (id: string): PermissionData | null => {
      return permissions.find((permission) => permission.id === id) || null;
    },
    [permissions]
  );

  return {
    permissions,
    roles,
    selectedRole,
    setSelectedRole,
    isLoading,
    isSaving,
    error,
    successMessage,
    availableSearchQuery,
    assignedSearchQuery,
    setAvailableSearchQuery,
    setAssignedSearchQuery,
    assignedPermissions,
    filteredAvailablePermissions,
    filteredAssignedPermissions,
    assignPermission,
    removePermission,
    hasPermission,
    getRoleLabel,
    findPermissionById,
    refresh,
  };
}
