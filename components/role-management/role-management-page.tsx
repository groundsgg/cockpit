"use client";

import { useMemo, useState } from "react";
import { Plus, AlertCircle, Search, Loader2 } from "lucide-react";
import { RoleManagementProps } from "./types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RoleTable } from "./role-table";
import { RoleFormDialog } from "./role-form-dialog";
import { RoleDeleteDialog } from "./role-delete-dialog";
import { useRoles } from "@/hooks/use-roles";

export function RoleManagement({ dict }: RoleManagementProps) {
  const roleDict = dict.roleManagement;
  const {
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
  } = useRoles(roleDict);

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<
    (typeof filteredAndSortedRoles)[number] | null
  >(null);
  const [roleToDelete, setRoleToDelete] = useState<
    (typeof filteredAndSortedRoles)[number] | null
  >(null);
  const [isCreateSubmitting, setIsCreateSubmitting] = useState(false);
  const [isEditSubmitting, setIsEditSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleCreateSubmit = async (values: {
    id: string;
    displayName: string;
    badgeColor: string;
  }) => {
    setIsCreateSubmitting(true);
    const result = await createRole(values);
    setIsCreateSubmitting(false);
    return result;
  };

  const handleEditSubmit = async (values: {
    id: string;
    displayName: string;
    badgeColor: string;
  }) => {
    setIsEditSubmitting(true);
    const result = await updateRole(values);
    setIsEditSubmitting(false);
    if (result.success) {
      setEditingRole(null);
    }
    return result;
  };

  const handleDeleteConfirm = async () => {
    if (!roleToDelete) return;
    setIsDeleting(true);
    const result = await deleteRole(roleToDelete.id);
    setIsDeleting(false);
    if (result.success) {
      setRoleToDelete(null);
      setIsDeleteOpen(false);
    }
  };

  const handleEdit = (role: (typeof filteredAndSortedRoles)[number]) => {
    setEditingRole(role);
    setIsEditOpen(true);
  };

  const handleDelete = (role: (typeof filteredAndSortedRoles)[number]) => {
    setRoleToDelete(role);
    setIsDeleteOpen(true);
  };

  const emptyStateMessage = useMemo(() => {
    if (searchQuery.trim()) {
      return roleDict.noRolesFound;
    }
    return roleDict.noRoles;
  }, [roleDict.noRoles, roleDict.noRolesFound, searchQuery]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">
            {roleDict.title}
          </h2>
          <p className="mt-1 text-muted-foreground">{roleDict.description}</p>
        </div>
        <Button onClick={() => setIsCreateOpen(true)}>
          <Plus className="mr-2 size-4" />
          {roleDict.createRole}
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
            placeholder={roleDict.searchRoles}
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
              {roleDict.loading}
            </span>
          </div>
        ) : filteredAndSortedRoles.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground">
            {emptyStateMessage}
          </div>
        ) : (
          <RoleTable
            dict={roleDict}
            roles={filteredAndSortedRoles}
            sortField={sortField}
            sortDirection={sortDirection}
            onSort={handleSort}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        )}
      </div>

      <RoleFormDialog
        dict={roleDict}
        mode="create"
        open={isCreateOpen}
        onOpenChange={setIsCreateOpen}
        isSubmitting={isCreateSubmitting}
        onSubmit={handleCreateSubmit}
      />

      <RoleFormDialog
        dict={roleDict}
        mode="edit"
        open={isEditOpen}
        onOpenChange={(open) => {
          setIsEditOpen(open);
          if (!open) {
            setEditingRole(null);
          }
        }}
        initialValues={
          editingRole
            ? {
                id: editingRole.id,
                displayName: editingRole.displayName || "",
                badgeColor: editingRole.badgeColor,
              }
            : undefined
        }
        isSubmitting={isEditSubmitting}
        onSubmit={handleEditSubmit}
      />

      <RoleDeleteDialog
        dict={roleDict}
        open={isDeleteOpen}
        onOpenChange={(open) => {
          setIsDeleteOpen(open);
          if (!open) {
            setRoleToDelete(null);
          }
        }}
        role={roleToDelete}
        isDeleting={isDeleting}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
}
