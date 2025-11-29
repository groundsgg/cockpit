"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Role,
  RoleFormValues,
  RoleManagementDictionary,
} from "@/components/role-management/types";

export interface RoleMutationResult {
  success: boolean;
  errorCode?: "conflict" | "in-use" | "unknown";
  errorMessage?: string;
}

interface UseRolesResult {
  roles: Role[];
  filteredAndSortedRoles: Role[];
  isLoading: boolean;
  error: string | null;
  successMessage: string | null;
  searchQuery: string;
  setSearchQuery: (value: string) => void;
  sortField: keyof Role | null;
  sortDirection: "asc" | "desc";
  handleSort: (field: keyof Role) => void;
  createRole: (values: RoleFormValues) => Promise<RoleMutationResult>;
  updateRole: (values: RoleFormValues) => Promise<RoleMutationResult>;
  deleteRole: (roleId: string) => Promise<RoleMutationResult>;
  reload: () => Promise<void>;
}

const formatDisplayName = (role: Role): string => {
  return role.displayName || role.id.charAt(0).toUpperCase() + role.id.slice(1);
};

export function useRoles(dict: RoleManagementDictionary): UseRolesResult {
  const [roles, setRoles] = useState<Role[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortField, setSortField] = useState<keyof Role | null>(null);
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");

  const reload = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/admin/roles");
      if (!response.ok) {
        throw new Error("Failed to load roles");
      }
      const data = await response.json();
      setRoles(data.roles || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : dict.error);
    } finally {
      setIsLoading(false);
    }
  }, [dict.error]);

  useEffect(() => {
    reload();
  }, [reload]);

  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => setSuccessMessage(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [successMessage]);

  const handleSort = useCallback(
    (field: keyof Role) => {
      if (sortField === field) {
        setSortDirection(sortDirection === "asc" ? "desc" : "asc");
      } else {
        setSortField(field);
        setSortDirection("asc");
      }
    },
    [sortField, sortDirection]
  );

  const filteredAndSortedRoles = useMemo(() => {
    let filtered = roles;

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter((role) => {
        const id = role.id?.toLowerCase() || "";
        const displayName = formatDisplayName(role).toLowerCase();
        const badgeColor = role.badgeColor.toLowerCase();
        return (
          id.includes(query) ||
          displayName.includes(query) ||
          badgeColor.includes(query)
        );
      });
    }

    if (!sortField) {
      return filtered;
    }

    return [...filtered].sort((a, b) => {
      let aValue: string | number | null | undefined = a[sortField] as
        | string
        | number
        | null
        | undefined;
      let bValue: string | number | null | undefined = b[sortField] as
        | string
        | number
        | null
        | undefined;

      if (aValue === null || aValue === undefined) aValue = "";
      if (bValue === null || bValue === undefined) bValue = "";

      if (sortField === "displayName") {
        aValue = formatDisplayName(a);
        bValue = formatDisplayName(b);
      }

      if (sortField === "badgeColor") {
        aValue = a.badgeColor;
        bValue = b.badgeColor;
      }

      const aStr = String(aValue).toLowerCase();
      const bStr = String(bValue).toLowerCase();

      if (aStr < bStr) return sortDirection === "asc" ? -1 : 1;
      if (aStr > bStr) return sortDirection === "asc" ? 1 : -1;
      return 0;
    });
  }, [roles, searchQuery, sortField, sortDirection]);

  const withStandardPayload = (values: RoleFormValues) => ({
    id: values.id.toLowerCase(),
    displayName: values.displayName.trim() || null,
    badgeColor: values.badgeColor,
  });

  const createRole = useCallback(
    async (values: RoleFormValues): Promise<RoleMutationResult> => {
      try {
        const response = await fetch("/api/admin/roles", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(withStandardPayload(values)),
        });

        if (response.status === 409) {
          return { success: false, errorCode: "conflict" };
        }

        if (!response.ok) {
          const errorData = await response.json();
          const message = errorData.error || dict.error;
          setError(message);
          return {
            success: false,
            errorCode: "unknown",
            errorMessage: message,
          };
        }

        setSuccessMessage(dict.roleCreated);
        await reload();
        return { success: true };
      } catch (err) {
        const message = err instanceof Error ? err.message : dict.error;
        setError(message);
        return { success: false, errorCode: "unknown", errorMessage: message };
      }
    },
    [dict.error, dict.roleCreated, reload]
  );

  const updateRole = useCallback(
    async (values: RoleFormValues): Promise<RoleMutationResult> => {
      try {
        const response = await fetch("/api/admin/roles", {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            id: values.id,
            displayName: values.displayName.trim() || null,
            badgeColor: values.badgeColor,
          }),
        });

        if (!response.ok) {
          const errorData = await response.json();
          const message = errorData.error || dict.error;
          setError(message);
          return {
            success: false,
            errorCode: "unknown",
            errorMessage: message,
          };
        }

        setSuccessMessage(dict.roleUpdated);
        await reload();
        return { success: true };
      } catch (err) {
        const message = err instanceof Error ? err.message : dict.error;
        setError(message);
        return { success: false, errorCode: "unknown", errorMessage: message };
      }
    },
    [dict.error, dict.roleUpdated, reload]
  );

  const deleteRole = useCallback(
    async (roleId: string): Promise<RoleMutationResult> => {
      try {
        const response = await fetch(`/api/admin/roles?id=${roleId}`, {
          method: "DELETE",
        });

        if (response.status === 409) {
          setError(dict.cannotDeleteInUse);
          return { success: false, errorCode: "in-use" };
        }

        if (!response.ok) {
          const errorData = await response.json();
          const message = errorData.error || dict.error;
          setError(message);
          return {
            success: false,
            errorCode: "unknown",
            errorMessage: message,
          };
        }

        setSuccessMessage(dict.roleDeleted);
        await reload();
        return { success: true };
      } catch (err) {
        const message = err instanceof Error ? err.message : dict.error;
        setError(message);
        return { success: false, errorCode: "unknown", errorMessage: message };
      }
    },
    [dict.cannotDeleteInUse, dict.error, dict.roleDeleted, reload]
  );

  return {
    roles,
    filteredAndSortedRoles,
    isLoading,
    error,
    successMessage,
    searchQuery,
    setSearchQuery,
    sortField,
    sortDirection,
    handleSort,
    createRole,
    updateRole,
    deleteRole,
    reload,
  };
}
