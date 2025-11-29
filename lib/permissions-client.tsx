"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { Permission } from "@/lib/permissions";

type PermissionsContextValue = {
  permissions: Permission[];
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
};

const PermissionsContext = createContext<PermissionsContextValue | undefined>(
  undefined
);

type PermissionsProviderProps = {
  initialPermissions?: Permission[];
  children: ReactNode;
};

export function PermissionsProvider({
  initialPermissions = [],
  children,
}: PermissionsProviderProps) {
  const [permissions, setPermissions] =
    useState<Permission[]>(initialPermissions);
  const [isLoading, setIsLoading] = useState(initialPermissions.length === 0);
  const [error, setError] = useState<string | null>(null);

  const fetchPermissions = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/user/permissions", {
        cache: "no-store",
      });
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
    if (initialPermissions.length === 0) {
      fetchPermissions();
    } else {
      setIsLoading(false);
    }
  }, [initialPermissions.length, fetchPermissions]);

  const value = useMemo<PermissionsContextValue>(
    () => ({
      permissions,
      isLoading,
      error,
      refetch: fetchPermissions,
    }),
    [permissions, isLoading, error, fetchPermissions]
  );

  return (
    <PermissionsContext.Provider value={value}>
      {children}
    </PermissionsContext.Provider>
  );
}

function usePermissionsContext(): PermissionsContextValue {
  const context = useContext(PermissionsContext);
  if (!context) {
    throw new Error(
      "useUserPermissions must be used within a PermissionsProvider"
    );
  }
  return context;
}

/**
 * Hook to get current user's permissions
 */
export function useUserPermissions() {
  return usePermissionsContext();
}

/**
 * Hook to check if user has a specific permission
 */
export function useHasPermission(permission: Permission) {
  const { permissions, isLoading } = usePermissionsContext();
  return {
    hasPermission: permissions.includes(permission),
    isLoading,
  };
}

/**
 * Hook to check if user has any of the specified permissions
 */
export function useHasAnyPermission(permissions: Permission[]) {
  const { permissions: userPermissions, isLoading } = usePermissionsContext();
  return {
    hasAnyPermission:
      permissions.length > 0 &&
      permissions.some((perm) => userPermissions.includes(perm)),
    isLoading,
  };
}
