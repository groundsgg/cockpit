"use client";

import { useMemo, useState } from "react";
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { Loader2, AlertCircle, CheckCircle2 } from "lucide-react";
import { Permission } from "@/lib/permissions";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useRolePermissions } from "@/hooks/use-role-permissions";
import { RolePermissionManagementProps } from "./types";
import { AvailablePermissionsPanel } from "./available-permissions-panel";
import { AssignedPermissionsPanel } from "./assigned-permissions-panel";

export function RolePermissionManagement({
  dict,
}: RolePermissionManagementProps) {
  const rolePermissionDict = dict.rolePermissionManagement;
  const {
    permissions,
    roles,
    selectedRole,
    setSelectedRole,
    isLoading,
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
  } = useRolePermissions(rolePermissionDict);

  const [activeId, setActiveId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    })
  );

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);

    if (!over || !selectedRole || selectedRole === "all") return;

    const permissionId = active.id as string;
    const permission = findPermissionById(permissionId);
    if (!permission) return;

    const permEnum = permission.name as Permission;
    if (!Object.values(Permission).includes(permEnum)) return;

    const overId = over.id as string;
    const currentlyAssigned = hasPermission(selectedRole, permEnum);

    if (overId === "assigned-permissions") {
      if (!currentlyAssigned) assignPermission(selectedRole, permEnum);
      return;
    }

    if (overId === "available-permissions") {
      if (currentlyAssigned) removePermission(selectedRole, permEnum);
      return;
    }

    const targetPermission = findPermissionById(overId);
    if (!targetPermission) return;

    const targetEnum = targetPermission.name as Permission;
    if (!Object.values(Permission).includes(targetEnum)) return;

    const targetIsAssigned = hasPermission(selectedRole, targetEnum);

    if (currentlyAssigned && !targetIsAssigned) {
      removePermission(selectedRole, permEnum);
    } else if (!currentlyAssigned && targetIsAssigned) {
      assignPermission(selectedRole, permEnum);
    }
  };

  const availableRoles = useMemo(() => roles.map((role) => role.id), [roles]);
  const activePermission = activeId ? findPermissionById(activeId) : null;
  const showSelectionPlaceholder = !selectedRole || selectedRole === "all";

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">
            {rolePermissionDict.title}
          </h2>
          <p className="mt-1 text-muted-foreground">
            {rolePermissionDict.description}
          </p>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-sm text-destructive">
          <AlertCircle className="size-4" />
          {error}
        </div>
      )}

      {successMessage && (
        <div className="flex items-center gap-2 rounded-lg border border-green-500/50 bg-green-500/10 p-4 text-sm text-green-700 dark:text-green-400">
          <CheckCircle2 className="size-4" />
          {successMessage}
        </div>
      )}

      <div className="flex items-center gap-4">
        <div className="w-64">
          <label className="mb-2 block text-sm font-medium">
            {rolePermissionDict.role}
          </label>
          <Select value={selectedRole} onValueChange={setSelectedRole}>
            <SelectTrigger>
              <SelectValue placeholder={rolePermissionDict.selectRole} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">
                {rolePermissionDict.selectRole}
              </SelectItem>
              {availableRoles.map((roleId) => (
                <SelectItem key={roleId} value={roleId}>
                  {getRoleLabel(roleId)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center p-8">
          <Loader2 className="size-6 animate-spin text-muted-foreground" />
          <span className="ml-2 text-muted-foreground">
            {rolePermissionDict.loading}
          </span>
        </div>
      ) : showSelectionPlaceholder ? (
        <div className="rounded-lg border bg-card p-8 text-center text-muted-foreground">
          {rolePermissionDict.selectRoleFirst}
        </div>
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          accessibility={{
            announcements: {
              onDragStart: ({ active }) => {
                const permission = findPermissionById(active.id as string);
                return `Started dragging permission ${permission?.name || ""}`;
              },
              onDragOver: ({ active, over }) => {
                if (!over) return "";
                const permission = findPermissionById(active.id as string);
                if (over.id === "assigned-permissions") {
                  return `Dropping ${permission?.name || ""} into assigned permissions`;
                }
                if (over.id === "available-permissions") {
                  return `Dropping ${permission?.name || ""} into available permissions`;
                }
                return "";
              },
              onDragEnd: ({ active, over }) => {
                const permission = findPermissionById(active.id as string);
                if (!over) {
                  return `Cancelled dragging ${permission?.name || ""}`;
                }
                return `Dropped ${permission?.name || ""}`;
              },
              onDragCancel: ({ active }) => {
                const permission = findPermissionById(active.id as string);
                return `Cancelled dragging permission ${permission?.name || ""}`;
              },
            },
          }}
        >
          <div className="grid grid-cols-2 gap-6">
            <AvailablePermissionsPanel
              dict={rolePermissionDict}
              permissions={filteredAvailablePermissions}
              assignedPermissions={assignedPermissions}
              searchQuery={availableSearchQuery}
              onSearchChange={setAvailableSearchQuery}
              activePermissionId={activeId}
            />
            <AssignedPermissionsPanel
              dict={rolePermissionDict}
              permissions={filteredAssignedPermissions}
              searchQuery={assignedSearchQuery}
              onSearchChange={setAssignedSearchQuery}
              activePermissionId={activeId}
              roleLabel={getRoleLabel(selectedRole)}
              onRemovePermission={(permission) =>
                removePermission(selectedRole, permission)
              }
            />
          </div>

          <DragOverlay>
            {activePermission ? (
              <div className="rounded-lg border bg-card p-3 opacity-90 shadow-lg">
                <div className="text-sm font-medium">
                  {activePermission.name}
                </div>
                {activePermission.description && (
                  <div className="text-xs text-muted-foreground">
                    {activePermission.description}
                  </div>
                )}
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      )}
    </div>
  );
}
