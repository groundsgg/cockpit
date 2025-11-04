"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import {
  Plus,
  Trash2,
  MoreVertical,
  Loader2,
  Search,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
} from "lucide-react";
import { authClient, useSession } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
  DropdownMenuCheckboxItem,
} from "@/components/ui/dropdown-menu";

type User = {
  id: string;
  email: string;
  name: string | null;
  role: string;
  emailVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
  authMethod?: "local" | "google" | "oidc";
};

type UserManagementProps = {
  dict: {
    userManagement: {
      title: string;
      description: string;
      createUser: string;
      email: string;
      name: string;
      password: string;
      role: string;
      actions: string;
      changeRole: string;
      deleteUser: string;
      cancel: string;
      save: string;
      create: string;
      confirmDelete: string;
      confirmDeleteDescription: string;
      userDeleted: string;
      userCreated: string;
      roleUpdated: string;
      error: string;
      loading: string;
      noUsers: string;
      admin: string;
      user: string;
      emailRequired: string;
      passwordRequired: string;
      nameRequired: string;
      invalidEmail: string;
      cannotChangeOwnRole: string;
      cannotDeleteSelf: string;
      passwordMinLength: string;
      createUserDescription: string;
      authMethod: string;
      localUser: string;
      socialLogin: string;
      oidcUser: string;
      roleManagedByClaims: string;
      searchUsers: string;
      noUsersFound: string;
    };
  };
};

export function UserManagement({ dict }: UserManagementProps) {
  const { data: session } = useSession();
  const currentUserId = session?.user?.id;

  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<User | null>(null);

  const [createFormData, setCreateFormData] = useState({
    email: "",
    name: "",
    password: "",
    role: "user" as "admin" | "user",
  });
  const [createFormErrors, setCreateFormErrors] = useState<
    Partial<Record<keyof typeof createFormData, string>>
  >({});

  const [isChangingRole, setIsChangingRole] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [sortField, setSortField] = useState<keyof User | null>(null);
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");

  const loadUsers = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await authClient.admin.listUsers({
        query: {
          limit: 1000,
        },
      });
      if (result.error) {
        setError(result.error.message || dict.userManagement.error);
      } else if (result.data) {
        const usersList = result.data.users || [];

        // Fetch account information for all users
        const userIds = usersList.map((user: User) => user.id);
        let accountMap: Record<string, string> = {};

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
          } catch (accountErr) {
            console.error("Error fetching account information:", accountErr);
            // Continue without account information if fetch fails
          }
        }

        // Map providerId to authMethod and add to users
        const usersWithAuthMethod = usersList.map((user: User) => {
          const providerId = accountMap[user.id];
          let authMethod: "local" | "google" | "oidc" | undefined;

          if (providerId === "credential") {
            authMethod = "local";
          } else if (providerId === "google") {
            authMethod = "google";
          } else if (providerId === "oidc") {
            authMethod = "oidc";
          }

          return {
            ...user,
            authMethod,
          };
        });

        setUsers(usersWithAuthMethod);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : dict.userManagement.error);
    } finally {
      setIsLoading(false);
    }
  }, [dict.userManagement.error]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => setSuccessMessage(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [successMessage]);

  const validateEmail = (email: string): boolean => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const handleCreateUser = async () => {
    setCreateFormErrors({});

    if (!createFormData.email) {
      setCreateFormErrors({ email: dict.userManagement.emailRequired });
      return;
    }
    if (!validateEmail(createFormData.email)) {
      setCreateFormErrors({ email: dict.userManagement.invalidEmail });
      return;
    }
    if (!createFormData.name) {
      setCreateFormErrors({ name: dict.userManagement.nameRequired });
      return;
    }
    if (!createFormData.password) {
      setCreateFormErrors({ password: dict.userManagement.passwordRequired });
      return;
    }
    if (createFormData.password.length < 8) {
      setCreateFormErrors({
        password: dict.userManagement.passwordMinLength,
      });
      return;
    }

    try {
      const result = await authClient.admin.createUser({
        email: createFormData.email,
        name: createFormData.name,
        password: createFormData.password,
        role: createFormData.role,
      });

      if (result.error) {
        setError(result.error.message || dict.userManagement.error);
      } else {
        setSuccessMessage(dict.userManagement.userCreated);
        setIsCreateDialogOpen(false);
        setCreateFormData({ email: "", name: "", password: "", role: "user" });
        await loadUsers();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : dict.userManagement.error);
    }
  };

  const handleDeleteUser = async () => {
    if (!userToDelete) return;

    if (userToDelete.id === currentUserId) {
      setError(dict.userManagement.cannotDeleteSelf);
      setIsDeleteDialogOpen(false);
      return;
    }

    try {
      const result = await authClient.admin.removeUser({
        userId: userToDelete.id,
      });

      if (result.error) {
        setError(result.error.message || dict.userManagement.error);
      } else {
        setSuccessMessage(dict.userManagement.userDeleted);
        setIsDeleteDialogOpen(false);
        setUserToDelete(null);
        await loadUsers();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : dict.userManagement.error);
    }
  };

  const handleRoleChange = async (
    userId: string,
    newRole: "admin" | "user" | "guest"
  ) => {
    if (userId === currentUserId) {
      setError(dict.userManagement.cannotChangeOwnRole);
      return;
    }

    // Prevent role changes for OIDC users
    const user = users.find((u) => u.id === userId);
    if (user?.authMethod === "oidc") {
      setError(dict.userManagement.roleManagedByClaims);
      return;
    }

    setIsChangingRole(true);
    try {
      const result = await authClient.admin.setRole({
        userId: userId,
        role: newRole,
      });

      if (result.error) {
        setError(result.error.message || dict.userManagement.error);
      } else {
        setSuccessMessage(dict.userManagement.roleUpdated);
        await loadUsers();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : dict.userManagement.error);
    } finally {
      setIsChangingRole(false);
    }
  };

  const handleSort = (field: keyof User) => {
    if (sortField === field) {
      // Toggle direction if same field
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      // Set new field with ascending direction
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const filteredAndSortedUsers = useMemo(() => {
    let filtered = users;

    // Apply search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter((user) => {
        const email = user.email?.toLowerCase() || "";
        const name = user.name?.toLowerCase() || "";
        const role = user.role?.toLowerCase() || "";
        const authMethod =
          user.authMethod === "local"
            ? dict.userManagement.localUser.toLowerCase()
            : user.authMethod === "google"
              ? dict.userManagement.socialLogin.toLowerCase()
              : user.authMethod === "oidc"
                ? dict.userManagement.oidcUser.toLowerCase()
                : "";

        return (
          email.includes(query) ||
          name.includes(query) ||
          role.includes(query) ||
          authMethod.includes(query)
        );
      });
    }

    // Apply sorting
    if (sortField) {
      filtered = [...filtered].sort((a, b) => {
        let aValue: string | number | null | undefined = a[sortField];
        let bValue: string | number | null | undefined = b[sortField];

        // Handle null/undefined values
        if (aValue === null || aValue === undefined) aValue = "";
        if (bValue === undefined || bValue === null) bValue = "";

        // Convert to string for comparison
        const aStr = String(aValue).toLowerCase();
        const bStr = String(bValue).toLowerCase();

        let comparison = 0;
        if (aStr < bStr) comparison = -1;
        else if (aStr > bStr) comparison = 1;

        return sortDirection === "asc" ? comparison : -comparison;
      });
    }

    return filtered;
  }, [users, searchQuery, sortField, sortDirection, dict.userManagement]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">
            {dict.userManagement.title}
          </h2>
          <p className="text-muted-foreground mt-1">
            {dict.userManagement.description}
          </p>
        </div>
        <Button onClick={() => setIsCreateDialogOpen(true)}>
          <Plus className="size-4" />
          {dict.userManagement.createUser}
        </Button>
      </div>

      {error && (
        <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-sm text-destructive">
          {error}
        </div>
      )}

      {successMessage && (
        <div className="rounded-lg border border-green-500/50 bg-green-500/10 p-4 text-sm text-green-700 dark:text-green-400">
          {successMessage}
        </div>
      )}

      <div className="flex items-center gap-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder={dict.userManagement.searchUsers}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      <div className="rounded-lg border bg-card">
        {isLoading ? (
          <div className="flex items-center justify-center p-8">
            <Loader2 className="size-6 animate-spin text-muted-foreground" />
            <span className="ml-2 text-muted-foreground">
              {dict.userManagement.loading}
            </span>
          </div>
        ) : filteredAndSortedUsers.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground">
            {searchQuery
              ? dict.userManagement.noUsersFound
              : dict.userManagement.noUsers}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">
                    <button
                      onClick={() => handleSort("email")}
                      className="flex items-center gap-2 hover:text-foreground transition-colors"
                    >
                      {dict.userManagement.email}
                      {sortField === "email" ? (
                        sortDirection === "asc" ? (
                          <ArrowUp className="size-4" />
                        ) : (
                          <ArrowDown className="size-4" />
                        )
                      ) : (
                        <ArrowUpDown className="size-4 opacity-50" />
                      )}
                    </button>
                  </th>
                  <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">
                    <button
                      onClick={() => handleSort("name")}
                      className="flex items-center gap-2 hover:text-foreground transition-colors"
                    >
                      {dict.userManagement.name}
                      {sortField === "name" ? (
                        sortDirection === "asc" ? (
                          <ArrowUp className="size-4" />
                        ) : (
                          <ArrowDown className="size-4" />
                        )
                      ) : (
                        <ArrowUpDown className="size-4 opacity-50" />
                      )}
                    </button>
                  </th>
                  <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">
                    <button
                      onClick={() => handleSort("authMethod")}
                      className="flex items-center gap-2 hover:text-foreground transition-colors"
                    >
                      {dict.userManagement.authMethod}
                      {sortField === "authMethod" ? (
                        sortDirection === "asc" ? (
                          <ArrowUp className="size-4" />
                        ) : (
                          <ArrowDown className="size-4" />
                        )
                      ) : (
                        <ArrowUpDown className="size-4 opacity-50" />
                      )}
                    </button>
                  </th>
                  <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">
                    <button
                      onClick={() => handleSort("role")}
                      className="flex items-center gap-2 hover:text-foreground transition-colors"
                    >
                      {dict.userManagement.role}
                      {sortField === "role" ? (
                        sortDirection === "asc" ? (
                          <ArrowUp className="size-4" />
                        ) : (
                          <ArrowDown className="size-4" />
                        )
                      ) : (
                        <ArrowUpDown className="size-4 opacity-50" />
                      )}
                    </button>
                  </th>
                  <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">
                    {dict.userManagement.actions}
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredAndSortedUsers.map((user) => (
                  <tr
                    key={user.id}
                    className="border-b transition-colors hover:bg-muted/50"
                  >
                    <td className="p-4 align-middle">{user.email}</td>
                    <td className="p-4 align-middle">{user.name || "-"}</td>
                    <td className="p-4 align-middle">
                      {user.authMethod ? (
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            user.authMethod === "local"
                              ? "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
                              : user.authMethod === "google"
                                ? "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
                                : "bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200"
                          }`}
                        >
                          {user.authMethod === "local"
                            ? dict.userManagement.localUser
                            : user.authMethod === "google"
                              ? dict.userManagement.socialLogin
                              : dict.userManagement.oidcUser}
                        </span>
                      ) : (
                        <span className="text-muted-foreground text-xs">-</span>
                      )}
                    </td>
                    <td className="p-4 align-middle">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          user.role === "admin"
                            ? "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200"
                            : user.role === "guest"
                              ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
                              : "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200"
                        }`}
                      >
                        {user.role === "admin"
                          ? dict.userManagement.admin
                          : user.role === "guest"
                            ? dict.userManagement.guest
                            : dict.userManagement.user}
                      </span>
                    </td>
                    <td className="p-4 align-middle">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreVertical className="size-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuSub>
                            <DropdownMenuSubTrigger
                              disabled={
                                user.id === currentUserId ||
                                isChangingRole ||
                                user.authMethod === "oidc"
                              }
                              title={
                                user.authMethod === "oidc"
                                  ? dict.userManagement.roleManagedByClaims
                                  : undefined
                              }
                            >
                              {dict.userManagement.changeRole}
                            </DropdownMenuSubTrigger>
                            <DropdownMenuSubContent>
                              <DropdownMenuCheckboxItem
                                checked={user.role === "admin"}
                                onSelect={(e) => {
                                  e.preventDefault();
                                  if (user.role !== "admin") {
                                    handleRoleChange(user.id, "admin");
                                  }
                                }}
                                disabled={
                                  user.id === currentUserId ||
                                  isChangingRole ||
                                  user.authMethod === "oidc"
                                }
                                title={
                                  user.authMethod === "oidc"
                                    ? dict.userManagement.roleManagedByClaims
                                    : undefined
                                }
                              >
                                {dict.userManagement.admin}
                              </DropdownMenuCheckboxItem>
                              <DropdownMenuCheckboxItem
                                checked={user.role === "user"}
                                onSelect={(e) => {
                                  e.preventDefault();
                                  if (user.role !== "user") {
                                    handleRoleChange(user.id, "user");
                                  }
                                }}
                                disabled={
                                  user.id === currentUserId ||
                                  isChangingRole ||
                                  user.authMethod === "oidc"
                                }
                                title={
                                  user.authMethod === "oidc"
                                    ? dict.userManagement.roleManagedByClaims
                                    : undefined
                                }
                              >
                                {dict.userManagement.user}
                              </DropdownMenuCheckboxItem>
                              <DropdownMenuCheckboxItem
                                checked={user.role === "guest"}
                                onSelect={(e) => {
                                  e.preventDefault();
                                  if (user.role !== "guest") {
                                    handleRoleChange(user.id, "guest");
                                  }
                                }}
                                disabled={
                                  user.id === currentUserId ||
                                  isChangingRole ||
                                  user.authMethod === "oidc"
                                }
                                title={
                                  user.authMethod === "oidc"
                                    ? dict.userManagement.roleManagedByClaims
                                    : undefined
                                }
                              >
                                {dict.userManagement.guest}
                              </DropdownMenuCheckboxItem>
                            </DropdownMenuSubContent>
                          </DropdownMenuSub>
                          <DropdownMenuItem
                            onSelect={(e) => {
                              e.preventDefault();
                              setUserToDelete(user);
                              setIsDeleteDialogOpen(true);
                            }}
                            disabled={user.id === currentUserId}
                            variant="destructive"
                          >
                            <Trash2 className="mr-2 size-4" />
                            {dict.userManagement.deleteUser}
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{dict.userManagement.createUser}</DialogTitle>
            <DialogDescription>
              {dict.userManagement.createUserDescription}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">
                {dict.userManagement.email}
              </label>
              <Input
                type="email"
                value={createFormData.email}
                onChange={(e) =>
                  setCreateFormData({
                    ...createFormData,
                    email: e.target.value,
                  })
                }
                aria-invalid={!!createFormErrors.email}
              />
              {createFormErrors.email && (
                <p className="text-sm text-destructive">
                  {createFormErrors.email}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">
                {dict.userManagement.name}
              </label>
              <Input
                type="text"
                value={createFormData.name}
                onChange={(e) =>
                  setCreateFormData({ ...createFormData, name: e.target.value })
                }
                aria-invalid={!!createFormErrors.name}
              />
              {createFormErrors.name && (
                <p className="text-sm text-destructive">
                  {createFormErrors.name}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">
                {dict.userManagement.password}
              </label>
              <Input
                type="password"
                value={createFormData.password}
                onChange={(e) =>
                  setCreateFormData({
                    ...createFormData,
                    password: e.target.value,
                  })
                }
                aria-invalid={!!createFormErrors.password}
              />
              {createFormErrors.password && (
                <p className="text-sm text-destructive">
                  {createFormErrors.password}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">
                {dict.userManagement.role}
              </label>
              <Select
                value={createFormData.role}
                onValueChange={(value) =>
                  setCreateFormData({
                    ...createFormData,
                    role: value as "admin" | "user",
                  })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="user">
                    {dict.userManagement.user}
                  </SelectItem>
                  <SelectItem value="admin">
                    {dict.userManagement.admin}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsCreateDialogOpen(false)}
            >
              {dict.userManagement.cancel}
            </Button>
            <Button onClick={handleCreateUser}>
              {dict.userManagement.create}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{dict.userManagement.deleteUser}</DialogTitle>
            <DialogDescription>
              {dict.userManagement.confirmDelete}
              <br />
              {dict.userManagement.confirmDeleteDescription}
            </DialogDescription>
          </DialogHeader>
          {userToDelete && (
            <div className="py-4">
              <p className="text-sm">
                <strong>{dict.userManagement.email}:</strong>{" "}
                {userToDelete.email}
              </p>
              <p className="text-sm">
                <strong>{dict.userManagement.name}:</strong>{" "}
                {userToDelete.name || "-"}
              </p>
            </div>
          )}
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setIsDeleteDialogOpen(false);
                setUserToDelete(null);
              }}
            >
              {dict.userManagement.cancel}
            </Button>
            <Button variant="destructive" onClick={handleDeleteUser}>
              {dict.userManagement.deleteUser}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
