"use client";

import { useState, useEffect, useCallback } from "react";
import { Plus, Trash2, MoreVertical, Loader2, Check, X } from "lucide-react";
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
  approved: boolean;
  createdAt: Date;
  updatedAt: Date;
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
      pendingApproval: string;
      pendingApprovalUsers: string;
      noPendingUsers: string;
      approveUser: string;
      rejectUser: string;
      confirmApprove: string;
      confirmApproveDescription: string;
      confirmReject: string;
      confirmRejectDescription: string;
      userApproved: string;
      userRejected: string;
      status: string;
      approved: string;
      allUsers: string;
      filterByStatus: string;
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
  const [isApproveDialogOpen, setIsApproveDialogOpen] = useState(false);
  const [isRejectDialogOpen, setIsRejectDialogOpen] = useState(false);
  const [userToApprove, setUserToApprove] = useState<User | null>(null);
  const [userToReject, setUserToReject] = useState<User | null>(null);
  const [statusFilter, setStatusFilter] = useState<"all" | "pending">("all");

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
        const usersWithApproval = (result.data.users || []).map((user: any) => ({
          ...user,
          approved: user.approved ?? true,
        }));
        setUsers(usersWithApproval);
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
    newRole: "admin" | "user"
  ) => {
    if (userId === currentUserId) {
      setError(dict.userManagement.cannotChangeOwnRole);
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

  const handleApproveUser = async () => {
    if (!userToApprove) return;

    try {
      const response = await fetch("/api/admin/approve-user", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ userId: userToApprove.id }),
      });

      if (!response.ok) {
        setError(dict.userManagement.error);
      } else {
        setSuccessMessage(dict.userManagement.userApproved);
        setIsApproveDialogOpen(false);
        setUserToApprove(null);
        await loadUsers();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : dict.userManagement.error);
    }
  };

  const handleRejectUser = async () => {
    if (!userToReject) return;

    try {
      const result = await authClient.admin.removeUser({
        userId: userToReject.id,
      });

      if (result.error) {
        setError(result.error.message || dict.userManagement.error);
      } else {
        setSuccessMessage(dict.userManagement.userRejected);
        setIsRejectDialogOpen(false);
        setUserToReject(null);
        await loadUsers();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : dict.userManagement.error);
    }
  };

  const filteredUsers =
    statusFilter === "pending"
      ? users.filter((user) => !user.approved)
      : users;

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
        <div className="flex gap-2">
          <Select
            value={statusFilter}
            onValueChange={(value) =>
              setStatusFilter(value as "all" | "pending")
            }
          >
            <SelectTrigger className="w-[180px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">
                {dict.userManagement.allUsers}
              </SelectItem>
              <SelectItem value="pending">
                {dict.userManagement.pendingApprovalUsers}
              </SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={() => setIsCreateDialogOpen(true)}>
            <Plus className="size-4" />
            {dict.userManagement.createUser}
          </Button>
        </div>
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

      <div className="rounded-lg border bg-card">
        {isLoading ? (
          <div className="flex items-center justify-center p-8">
            <Loader2 className="size-6 animate-spin text-muted-foreground" />
            <span className="ml-2 text-muted-foreground">
              {dict.userManagement.loading}
            </span>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground">
            {statusFilter === "pending"
              ? dict.userManagement.noPendingUsers
              : dict.userManagement.noUsers}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">
                    {dict.userManagement.email}
                  </th>
                  <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">
                    {dict.userManagement.name}
                  </th>
                  <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">
                    {dict.userManagement.role}
                  </th>
                  <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">
                    {dict.userManagement.status}
                  </th>
                  <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">
                    {dict.userManagement.actions}
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user) => (
                  <tr
                    key={user.id}
                    className="border-b transition-colors hover:bg-muted/50"
                  >
                    <td className="p-4 align-middle">{user.email}</td>
                    <td className="p-4 align-middle">{user.name || "-"}</td>
                    <td className="p-4 align-middle">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          user.role === "admin"
                            ? "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200"
                            : "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200"
                        }`}
                      >
                        {user.role === "admin"
                          ? dict.userManagement.admin
                          : dict.userManagement.user}
                      </span>
                    </td>
                    <td className="p-4 align-middle">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          user.approved
                            ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                            : "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
                        }`}
                      >
                        {user.approved
                          ? dict.userManagement.approved
                          : dict.userManagement.pendingApproval}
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
                          {!user.approved && (
                            <>
                              <DropdownMenuItem
                                onSelect={(e) => {
                                  e.preventDefault();
                                  setUserToApprove(user);
                                  setIsApproveDialogOpen(true);
                                }}
                              >
                                <Check className="mr-2 size-4" />
                                {dict.userManagement.approveUser}
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onSelect={(e) => {
                                  e.preventDefault();
                                  setUserToReject(user);
                                  setIsRejectDialogOpen(true);
                                }}
                                variant="destructive"
                              >
                                <X className="mr-2 size-4" />
                                {dict.userManagement.rejectUser}
                              </DropdownMenuItem>
                            </>
                          )}
                          <DropdownMenuSub>
                            <DropdownMenuSubTrigger
                              disabled={
                                user.id === currentUserId || isChangingRole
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
                                  user.id === currentUserId || isChangingRole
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
                                  user.id === currentUserId || isChangingRole
                                }
                              >
                                {dict.userManagement.user}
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

      <Dialog open={isApproveDialogOpen} onOpenChange={setIsApproveDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{dict.userManagement.approveUser}</DialogTitle>
            <DialogDescription>
              {dict.userManagement.confirmApprove}
              <br />
              {dict.userManagement.confirmApproveDescription}
            </DialogDescription>
          </DialogHeader>
          {userToApprove && (
            <div className="py-4">
              <p className="text-sm">
                <strong>{dict.userManagement.email}:</strong>{" "}
                {userToApprove.email}
              </p>
              <p className="text-sm">
                <strong>{dict.userManagement.name}:</strong>{" "}
                {userToApprove.name || "-"}
              </p>
            </div>
          )}
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setIsApproveDialogOpen(false);
                setUserToApprove(null);
              }}
            >
              {dict.userManagement.cancel}
            </Button>
            <Button onClick={handleApproveUser}>
              {dict.userManagement.approveUser}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isRejectDialogOpen} onOpenChange={setIsRejectDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{dict.userManagement.rejectUser}</DialogTitle>
            <DialogDescription>
              {dict.userManagement.confirmReject}
              <br />
              {dict.userManagement.confirmRejectDescription}
            </DialogDescription>
          </DialogHeader>
          {userToReject && (
            <div className="py-4">
              <p className="text-sm">
                <strong>{dict.userManagement.email}:</strong>{" "}
                {userToReject.email}
              </p>
              <p className="text-sm">
                <strong>{dict.userManagement.name}:</strong>{" "}
                {userToReject.name || "-"}
              </p>
            </div>
          )}
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setIsRejectDialogOpen(false);
                setUserToReject(null);
              }}
            >
              {dict.userManagement.cancel}
            </Button>
            <Button variant="destructive" onClick={handleRejectUser}>
              {dict.userManagement.rejectUser}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
