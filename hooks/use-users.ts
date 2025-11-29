"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { authClient, useSession } from "@/lib/auth-client";
import {
  AuthMethod,
  CreateUserFormValues,
  Role,
  User,
  UserManagementDictionary,
} from "@/components/user-management/types";

export interface UserMutationResult {
  success: boolean;
  errorCode?: "self" | "managed" | "unknown";
  errorMessage?: string;
}

interface ChangeRoleParams {
  userId: string;
  newRole: string;
  authMethod?: AuthMethod;
}

interface UseUsersResult {
  users: User[];
  roles: Role[];
  filteredAndSortedUsers: User[];
  isLoading: boolean;
  error: string | null;
  successMessage: string | null;
  searchQuery: string;
  setSearchQuery: (value: string) => void;
  sortField: keyof User | null;
  sortDirection: "asc" | "desc";
  handleSort: (field: keyof User) => void;
  createUser: (values: CreateUserFormValues) => Promise<UserMutationResult>;
  deleteUser: (userId: string) => Promise<UserMutationResult>;
  changeUserRole: (params: ChangeRoleParams) => Promise<UserMutationResult>;
  currentUserId?: string;
  reload: () => Promise<void>;
}

export function useUsers(dict: UserManagementDictionary): UseUsersResult {
  const { data: session } = useSession();
  const currentUserId = session?.user?.id;

  const [users, setUsers] = useState<User[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortField, setSortField] = useState<keyof User | null>(null);
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");

  const fetchRoles = useCallback(async (): Promise<Role[]> => {
    const response = await fetch("/api/admin/roles");
    if (!response.ok) {
      throw new Error("Failed to load roles");
    }
    const data = await response.json();
    return data.roles || [];
  }, []);

  const fetchUsers = useCallback(async (): Promise<User[]> => {
    const result = await authClient.admin.listUsers({
      query: { limit: 1000 },
    });
    if (result.error) {
      throw new Error(result.error.message || dict.error);
    }

    const usersList = result.data?.users || [];
    const userIds = usersList.map((user: any) => user.id);

    let accountMap: Record<string, { authMethod: AuthMethod }> = {};
    if (userIds.length > 0) {
      try {
        const accountsResponse = await fetch("/api/admin/user-accounts", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ userIds }),
        });
        if (accountsResponse.ok) {
          const accountsData = await accountsResponse.json();
          accountMap = accountsData.accounts || {};
        }
      } catch {
        // Ignore account lookup errors; authMethod will be undefined.
      }
    }

    return usersList.map((user: any) => ({
      ...user,
      authMethod: accountMap[user.id]?.authMethod,
    }));
  }, [dict.error]);

  const reload = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [usersData, rolesData] = await Promise.all([
        fetchUsers(),
        fetchRoles(),
      ]);
      setUsers(usersData);
      setRoles(rolesData);
    } catch (err) {
      setError(err instanceof Error ? err.message : dict.error);
    } finally {
      setIsLoading(false);
    }
  }, [dict.error, fetchRoles, fetchUsers]);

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
    (field: keyof User) => {
      if (sortField === field) {
        setSortDirection(sortDirection === "asc" ? "desc" : "asc");
      } else {
        setSortField(field);
        setSortDirection("asc");
      }
    },
    [sortField, sortDirection]
  );

  const filteredAndSortedUsers = useMemo(() => {
    let filtered = users;

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter((user) => {
        const email = user.email?.toLowerCase() || "";
        const name = user.name?.toLowerCase() || "";
        const role = user.role?.toLowerCase() || "";
        const authMethodLabel =
          user.authMethod === "local"
            ? dict.localUser.toLowerCase()
            : user.authMethod === "oidc"
              ? dict.oidcUser.toLowerCase()
              : "";

        return (
          email.includes(query) ||
          name.includes(query) ||
          role.includes(query) ||
          authMethodLabel.includes(query)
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

      const aStr = String(aValue).toLowerCase();
      const bStr = String(bValue).toLowerCase();

      if (aStr < bStr) return sortDirection === "asc" ? -1 : 1;
      if (aStr > bStr) return sortDirection === "asc" ? 1 : -1;
      return 0;
    });
  }, [
    users,
    searchQuery,
    sortField,
    sortDirection,
    dict.localUser,
    dict.oidcUser,
  ]);

  const createUser = useCallback(
    async (values: CreateUserFormValues): Promise<UserMutationResult> => {
      try {
        const result = await authClient.admin.createUser({
          email: values.email,
          name: values.name,
          password: values.password,
          role: values.role as any,
        });

        if (result.error) {
          const message = result.error.message || dict.error;
          setError(message);
          return {
            success: false,
            errorCode: "unknown",
            errorMessage: message,
          };
        }

        setSuccessMessage(dict.userCreated);
        await reload();
        return { success: true };
      } catch (err) {
        const message = err instanceof Error ? err.message : dict.error;
        setError(message);
        return { success: false, errorCode: "unknown", errorMessage: message };
      }
    },
    [dict.error, dict.userCreated, reload]
  );

  const deleteUser = useCallback(
    async (userId: string): Promise<UserMutationResult> => {
      if (userId === currentUserId) {
        setError(dict.cannotDeleteSelf);
        return {
          success: false,
          errorCode: "self",
          errorMessage: dict.cannotDeleteSelf,
        };
      }
      try {
        const result = await authClient.admin.removeUser({ userId });
        if (result.error) {
          const message = result.error.message || dict.error;
          setError(message);
          return {
            success: false,
            errorCode: "unknown",
            errorMessage: message,
          };
        }
        setSuccessMessage(dict.userDeleted);
        await reload();
        return { success: true };
      } catch (err) {
        const message = err instanceof Error ? err.message : dict.error;
        setError(message);
        return { success: false, errorCode: "unknown", errorMessage: message };
      }
    },
    [currentUserId, dict.cannotDeleteSelf, dict.error, dict.userDeleted, reload]
  );

  const changeUserRole = useCallback(
    async ({
      userId,
      newRole,
      authMethod,
    }: ChangeRoleParams): Promise<UserMutationResult> => {
      if (userId === currentUserId) {
        setError(dict.cannotChangeOwnRole);
        return {
          success: false,
          errorCode: "self",
          errorMessage: dict.cannotChangeOwnRole,
        };
      }

      if (authMethod === "oidc") {
        setError(dict.roleManagedByClaims);
        return {
          success: false,
          errorCode: "managed",
          errorMessage: dict.roleManagedByClaims,
        };
      }

      try {
        const result = await authClient.admin.setRole({
          userId,
          role: newRole as any,
        });
        if (result.error) {
          const message = result.error.message || dict.error;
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
    [
      currentUserId,
      dict.cannotChangeOwnRole,
      dict.error,
      dict.roleManagedByClaims,
      dict.roleUpdated,
      reload,
    ]
  );

  return {
    users,
    roles,
    filteredAndSortedUsers,
    isLoading,
    error,
    successMessage,
    searchQuery,
    setSearchQuery,
    sortField,
    sortDirection,
    handleSort,
    createUser,
    deleteUser,
    changeUserRole,
    currentUserId,
    reload,
  };
}
