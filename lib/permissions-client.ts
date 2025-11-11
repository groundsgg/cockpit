"use client";

import { useState, useEffect, useCallback } from "react";
import { Permission } from "@/lib/permissions";

/**
 * Hook to get current user's permissions
 */
export function useUserPermissions() {
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPermissions = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/user/permissions");
      if (!response.ok) {
        throw new Error("Failed to fetch permissions");
      }
      const data = await response.json();
      setPermissions(data.permissions || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
      setPermissions([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPermissions();
  }, [fetchPermissions]);

  return { permissions, isLoading, error, refetch: fetchPermissions };
}

/**
 * Hook to check if user has a specific permission
 */
export function useHasPermission(permission: Permission) {
  const { permissions, isLoading } = useUserPermissions();
  return {
    hasPermission: permissions.includes(permission),
    isLoading,
  };
}

/**
 * Hook to check if user has any of the specified permissions
 */
export function useHasAnyPermission(permissions: Permission[]) {
  const { permissions: userPermissions, isLoading } = useUserPermissions();
  return {
    hasAnyPermission:
      permissions.length > 0 &&
      permissions.some((perm) => userPermissions.includes(perm)),
    isLoading,
  };
}
