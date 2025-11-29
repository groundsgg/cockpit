"use client";

import { useMemo, useState } from "react";
import { AlertCircle, Loader2, Plus, Search } from "lucide-react";
import { UserManagementProps, User } from "./types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { UserTable } from "./user-table";
import { CreateUserDialog } from "./create-user-dialog";
import { DeleteUserDialog } from "./delete-user-dialog";
import { useUsers } from "@/hooks/use-users";

export function UserManagement({ dict }: UserManagementProps) {
  const userDict = dict.userManagement;
  const {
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
  } = useUsers(userDict);

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<User | null>(null);
  const [isCreateSubmitting, setIsCreateSubmitting] = useState(false);
  const [isDeletingUser, setIsDeletingUser] = useState(false);
  const [isChangingRole, setIsChangingRole] = useState(false);

  const emptyStateMessage = useMemo(() => {
    if (searchQuery.trim()) {
      return userDict.noUsersFound;
    }
    return userDict.noUsers;
  }, [userDict.noUsers, userDict.noUsersFound, searchQuery]);

  const handleCreateSubmit = async (values: {
    email: string;
    name: string;
    password: string;
    role: string;
  }) => {
    setIsCreateSubmitting(true);
    const result = await createUser(values);
    setIsCreateSubmitting(false);
    if (result.success) {
      setIsCreateOpen(false);
    }
    return result;
  };

  const handleDeleteConfirm = async () => {
    if (!userToDelete) return;
    setIsDeletingUser(true);
    const result = await deleteUser(userToDelete.id);
    setIsDeletingUser(false);
    if (result.success) {
      setUserToDelete(null);
      setIsDeleteOpen(false);
    }
  };

  const handleRoleChange = async (user: User, roleId: string) => {
    setIsChangingRole(true);
    await changeUserRole({
      userId: user.id,
      newRole: roleId,
      authMethod: user.authMethod,
    });
    setIsChangingRole(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">
            {userDict.title}
          </h2>
          <p className="mt-1 text-muted-foreground">{userDict.description}</p>
        </div>
        <Button onClick={() => setIsCreateOpen(true)}>
          <Plus className="mr-2 size-4" />
          {userDict.createUser}
        </Button>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-destructive bg-destructive/10 p-4 text-destructive">
          <AlertCircle className="size-4" />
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
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder={userDict.searchUsers}
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      <div className="rounded-lg border bg-card">
        {isLoading ? (
          <div className="flex items-center justify-center p-8">
            <Loader2 className="size-6 animate-spin text-muted-foreground" />
            <span className="ml-2 text-muted-foreground">
              {userDict.loading}
            </span>
          </div>
        ) : filteredAndSortedUsers.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground">
            {emptyStateMessage}
          </div>
        ) : (
          <UserTable
            dict={userDict}
            users={filteredAndSortedUsers}
            roles={roles}
            sortField={sortField}
            sortDirection={sortDirection}
            onSort={handleSort}
            currentUserId={currentUserId}
            isChangingRole={isChangingRole}
            onRoleChange={handleRoleChange}
            onDelete={(user) => {
              setUserToDelete(user);
              setIsDeleteOpen(true);
            }}
          />
        )}
      </div>

      <CreateUserDialog
        dict={userDict}
        open={isCreateOpen}
        onOpenChange={setIsCreateOpen}
        roles={roles}
        isSubmitting={isCreateSubmitting}
        onSubmit={handleCreateSubmit}
      />

      <DeleteUserDialog
        dict={userDict}
        open={isDeleteOpen}
        onOpenChange={(open) => {
          setIsDeleteOpen(open);
          if (!open) {
            setUserToDelete(null);
          }
        }}
        user={userToDelete}
        isDeleting={isDeletingUser}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
}
