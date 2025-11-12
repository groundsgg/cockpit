"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import {
  DndContext,
  DragOverlay,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragEndEvent,
  useDroppable,
} from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  Loader2,
  GripVertical,
  X,
  AlertCircle,
  CheckCircle2,
  Search,
} from "lucide-react";
import { Permission } from "@/lib/permissions";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type PermissionData = {
  id: string;
  name: string;
  description: string | null;
};

type RolePermission = {
  role: string;
  permission: Permission;
};

type Role = {
  id: string;
  displayName: string | null;
  badgeColor: string;
  createdAt: Date;
  updatedAt: Date;
};

type RolePermissionManagementProps = {
  dict: {
    rolePermissionManagement: {
      title: string;
      description: string;
      role: string;
      permission: string;
      descriptionLabel: string;
      save: string;
      cancel: string;
      loading: string;
      error: string;
      success: string;
      selectRole: string;
      noPermissions: string;
      admin: string;
      user: string;
      guest: string;
      supporter: string;
      availablePermissions: string;
      assignedPermissions: string;
      selectRoleFirst: string;
      dragToAssign: string;
      dragToRemove: string;
      searchAvailablePermissions: string;
      searchAssignedPermissions: string;
    };
  };
};

function PermissionItem({
  permission,
  description,
  onRemove,
  isAssigned = false,
  isDragging = false,
}: {
  permission: PermissionData;
  description: string | null;
  onRemove?: () => void;
  isAssigned?: boolean;
  isDragging?: boolean;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging: itemDragging,
  } = useSortable({
    id: permission.id,
    disabled: isDragging,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: itemDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={cn(
        "group flex items-center gap-3 rounded-lg border bg-card p-3 transition-colors",
        itemDragging && "opacity-50",
        !isAssigned && "hover:bg-accent cursor-grab active:cursor-grabbing"
      )}
      role={isAssigned ? "listitem" : "button"}
      aria-label={
        isAssigned
          ? `Assigned permission: ${permission.name}`
          : `Available permission: ${permission.name}`
      }
      tabIndex={0}
    >
      <div
        className="flex items-center text-muted-foreground"
        aria-label="Drag handle"
      >
        <GripVertical className="size-4" aria-hidden="true" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="font-medium text-sm">{permission.name}</div>
        {description && (
          <div className="text-xs text-muted-foreground truncate">
            {description}
          </div>
        )}
      </div>
      {isAssigned && onRemove && (
        <Button
          variant="ghost"
          size="icon"
          className="size-6 opacity-0 group-hover:opacity-100 transition-opacity"
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          aria-label={`Remove permission ${permission.name}`}
          type="button"
        >
          <X className="size-4" aria-hidden="true" />
        </Button>
      )}
    </div>
  );
}

function DroppableZone({
  id,
  children,
  isActive,
  className,
  ariaLabel,
}: {
  id: string;
  children: React.ReactNode;
  isActive: boolean;
  className?: string;
  ariaLabel: string;
}) {
  const { setNodeRef } = useDroppable({
    id,
  });

  return (
    <div
      ref={setNodeRef}
      className={className}
      role="region"
      aria-label={ariaLabel}
    >
      {children}
    </div>
  );
}

export function RolePermissionManagement({
  dict,
}: RolePermissionManagementProps) {
  const [permissions, setPermissions] = useState<PermissionData[]>([]);
  const [rolePermissions, setRolePermissions] = useState<RolePermission[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [selectedRole, setSelectedRole] = useState<string>("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [availableSearchQuery, setAvailableSearchQuery] = useState<string>("");
  const [assignedSearchQuery, setAssignedSearchQuery] = useState<string>("");

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  const loadData = useCallback(async () => {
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
      setError(
        err instanceof Error ? err.message : dict.rolePermissionManagement.error
      );
    } finally {
      setIsLoading(false);
    }
  }, [dict.rolePermissionManagement.error]);

  useEffect(() => {
    loadData();
  }, [loadData]);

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

  const getRoleLabel = (role: string): string => {
    const roleData = roles.find((r) => r.id === role);
    if (roleData) {
      return (
        roleData.displayName ||
        roleData.id.charAt(0).toUpperCase() + roleData.id.slice(1)
      );
    }
    // Fallback for legacy roles in dictionary
    switch (role) {
      case "admin":
        return dict.rolePermissionManagement.admin;
      case "user":
        return dict.rolePermissionManagement.user;
      case "guest":
        return dict.rolePermissionManagement.guest;
      case "supporter":
        return dict.rolePermissionManagement.supporter;
      default:
        return role.charAt(0).toUpperCase() + role.slice(1);
    }
  };

  const hasPermission = useCallback(
    (role: string, permission: Permission): boolean => {
      return rolePermissions.some(
        (rp) => rp.role === role && rp.permission === permission
      );
    },
    [rolePermissions]
  );

  const assignPermission = async (role: string, permission: Permission) => {
    if (isSaving || !role || role === "all") return;
    setIsSaving(true);
    setError(null);
    const previousRolePermissions = [...rolePermissions];
    try {
      setRolePermissions((prev) => [...prev, { role, permission }]);
      setSuccessMessage(dict.rolePermissionManagement.success);
      const response = await fetch("/api/admin/permissions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ role, permission }),
      });
      if (!response.ok) {
        throw new Error("Failed to assign permission");
      }
    } catch (err) {
      setRolePermissions(previousRolePermissions);
      await loadData();
      setError(
        err instanceof Error ? err.message : dict.rolePermissionManagement.error
      );
    } finally {
      setIsSaving(false);
    }
  };

  const removePermission = async (role: string, permission: Permission) => {
    if (isSaving || !role) return;
    setIsSaving(true);
    setError(null);
    const previousRolePermissions = [...rolePermissions];
    try {
      setRolePermissions((prev) =>
        prev.filter((rp) => !(rp.role === role && rp.permission === permission))
      );
      setSuccessMessage(dict.rolePermissionManagement.success);
      const response = await fetch("/api/admin/permissions", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ role, permission }),
      });
      if (!response.ok) {
        throw new Error("Failed to remove permission");
      }
    } catch (err) {
      setRolePermissions(previousRolePermissions);
      await loadData();
      setError(
        err instanceof Error ? err.message : dict.rolePermissionManagement.error
      );
    } finally {
      setIsSaving(false);
    }
  };

  const availablePermissions = useMemo(() => {
    if (!selectedRole || selectedRole === "all") {
      return [];
    }
    return permissions.filter((perm) => {
      const permEnum = perm.name as Permission;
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
    return permissions.filter((perm) => {
      const permEnum = perm.name as Permission;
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
    return availablePermissions.filter((perm) => {
      const nameMatch = perm.name.toLowerCase().includes(query);
      const descriptionMatch =
        perm.description?.toLowerCase().includes(query) ?? false;
      return nameMatch || descriptionMatch;
    });
  }, [availablePermissions, availableSearchQuery]);

  const filteredAssignedPermissions = useMemo(() => {
    if (!assignedSearchQuery.trim()) {
      return assignedPermissions;
    }
    const query = assignedSearchQuery.toLowerCase();
    return assignedPermissions.filter((perm) => {
      const nameMatch = perm.name.toLowerCase().includes(query);
      const descriptionMatch =
        perm.description?.toLowerCase().includes(query) ?? false;
      return nameMatch || descriptionMatch;
    });
  }, [assignedPermissions, assignedSearchQuery]);

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);

    if (!over || !selectedRole || selectedRole === "all") {
      return;
    }

    const permissionId = active.id as string;
    const permission = permissions.find((p) => p.id === permissionId);
    if (!permission) return;

    const permEnum = permission.name as Permission;
    if (!Object.values(Permission).includes(permEnum)) return;

    const overId = over.id as string;
    const currentlyAssigned = hasPermission(selectedRole, permEnum);

    // If dropped on assigned permissions drop zone
    if (overId === "assigned-permissions") {
      if (!currentlyAssigned) {
        assignPermission(selectedRole, permEnum);
      }
      return;
    }

    // If dropped on available permissions drop zone
    if (overId === "available-permissions") {
      if (currentlyAssigned) {
        removePermission(selectedRole, permEnum);
      }
      return;
    }

    // If dropped on another permission item, determine target zone by checking if target is assigned
    const targetPermission = permissions.find((p) => p.id === overId);
    if (targetPermission) {
      const targetPermEnum = targetPermission.name as Permission;
      if (!Object.values(Permission).includes(targetPermEnum)) return;

      const targetIsAssigned = hasPermission(selectedRole, targetPermEnum);

      // If dragging from assigned to available (target is in available)
      if (currentlyAssigned && !targetIsAssigned) {
        removePermission(selectedRole, permEnum);
      }
      // If dragging from available to assigned (target is in assigned)
      else if (!currentlyAssigned && targetIsAssigned) {
        assignPermission(selectedRole, permEnum);
      }
    }
  };

  const availableRoles = useMemo(() => {
    return roles.map((role) => role.id);
  }, [roles]);

  const activePermission = activeId
    ? permissions.find((p) => p.id === activeId)
    : null;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">
            {dict.rolePermissionManagement.title}
          </h2>
          <p className="text-muted-foreground mt-1">
            {dict.rolePermissionManagement.description}
          </p>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-sm text-destructive flex items-center gap-2">
          <AlertCircle className="size-4" />
          {error}
        </div>
      )}

      {successMessage && (
        <div className="rounded-lg border border-green-500/50 bg-green-500/10 p-4 text-sm text-green-700 dark:text-green-400 flex items-center gap-2">
          <CheckCircle2 className="size-4" />
          {successMessage}
        </div>
      )}

      <div className="flex items-center gap-4">
        <div className="w-64">
          <label className="text-sm font-medium mb-2 block">
            {dict.rolePermissionManagement.role}
          </label>
          <Select value={selectedRole} onValueChange={setSelectedRole}>
            <SelectTrigger>
              <SelectValue
                placeholder={dict.rolePermissionManagement.selectRole}
              />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">
                {dict.rolePermissionManagement.selectRole}
              </SelectItem>
              {availableRoles.map((role) => (
                <SelectItem key={role} value={role}>
                  {getRoleLabel(role)}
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
            {dict.rolePermissionManagement.loading}
          </span>
        </div>
      ) : !selectedRole || selectedRole === "all" ? (
        <div className="rounded-lg border bg-card p-8 text-center text-muted-foreground">
          {dict.rolePermissionManagement.selectRoleFirst}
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
                const permission = permissions.find((p) => p.id === active.id);
                return `Started dragging permission ${permission?.name || ""}`;
              },
              onDragOver: ({ active, over }) => {
                if (!over) return "";
                const permission = permissions.find((p) => p.id === active.id);
                if (over.id === "assigned-permissions") {
                  return `Dropping ${permission?.name || ""} into assigned permissions`;
                }
                if (over.id === "available-permissions") {
                  return `Dropping ${permission?.name || ""} into available permissions`;
                }
                return "";
              },
              onDragEnd: ({ active, over }) => {
                const permission = permissions.find((p) => p.id === active.id);
                if (!over) {
                  return `Cancelled dragging ${permission?.name || ""}`;
                }
                return `Dropped ${permission?.name || ""}`;
              },
              onDragCancel: ({ active }) => {
                const permission = permissions.find((p) => p.id === active.id);
                return `Cancelled dragging permission ${permission?.name || ""}`;
              },
            },
          }}
        >
          <div className="grid grid-cols-2 gap-6">
            {/* Available Permissions */}
            <div className="space-y-2">
              <h3 className="text-sm font-semibold">
                {dict.rolePermissionManagement.availablePermissions}
              </h3>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 size-4 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder={
                    dict.rolePermissionManagement.searchAvailablePermissions
                  }
                  value={availableSearchQuery}
                  onChange={(e) => setAvailableSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>
              <DroppableZone
                id="available-permissions"
                isActive={
                  !!activeId &&
                  !assignedPermissions.some((p) => p.id === activeId)
                }
                ariaLabel="Available permissions drop zone"
                className={cn(
                  "rounded-lg border-2 border-dashed h-[500px] overflow-y-auto p-4 transition-colors",
                  activeId &&
                    !assignedPermissions.some((p) => p.id === activeId)
                    ? "border-primary bg-primary/5"
                    : "border-muted bg-muted/20"
                )}
              >
                {filteredAvailablePermissions.length === 0 ? (
                  <div className="flex items-center justify-center h-full text-sm text-muted-foreground">
                    {dict.rolePermissionManagement.noPermissions}
                  </div>
                ) : (
                  <SortableContext
                    items={filteredAvailablePermissions.map((p) => p.id)}
                    strategy={verticalListSortingStrategy}
                  >
                    <div className="space-y-2">
                      {filteredAvailablePermissions.map((perm) => {
                        const permEnum = perm.name as Permission;
                        if (!Object.values(Permission).includes(permEnum)) {
                          return null;
                        }
                        return (
                          <PermissionItem
                            key={perm.id}
                            permission={perm}
                            description={perm.description}
                            isAssigned={false}
                            isDragging={activeId === perm.id}
                          />
                        );
                      })}
                    </div>
                  </SortableContext>
                )}
              </DroppableZone>
              <p className="text-xs text-muted-foreground">
                {dict.rolePermissionManagement.dragToAssign}
              </p>
            </div>

            {/* Assigned Permissions */}
            <div className="space-y-2">
              <h3 className="text-sm font-semibold">
                {dict.rolePermissionManagement.assignedPermissions} (
                {getRoleLabel(selectedRole)})
              </h3>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 size-4 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder={
                    dict.rolePermissionManagement.searchAssignedPermissions
                  }
                  value={assignedSearchQuery}
                  onChange={(e) => setAssignedSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>
              <DroppableZone
                id="assigned-permissions"
                isActive={
                  !!activeId &&
                  assignedPermissions.some((p) => p.id === activeId)
                }
                ariaLabel={`Assigned permissions for ${getRoleLabel(selectedRole)} role`}
                className={cn(
                  "rounded-lg border-2 border-dashed h-[500px] overflow-y-auto p-4 transition-colors",
                  activeId && assignedPermissions.some((p) => p.id === activeId)
                    ? "border-primary bg-primary/5"
                    : "border-muted bg-muted/20"
                )}
              >
                {filteredAssignedPermissions.length === 0 ? (
                  <div className="flex items-center justify-center h-full text-sm text-muted-foreground">
                    {dict.rolePermissionManagement.noPermissions}
                  </div>
                ) : (
                  <SortableContext
                    items={filteredAssignedPermissions.map((p) => p.id)}
                    strategy={verticalListSortingStrategy}
                  >
                    <div className="space-y-2">
                      {filteredAssignedPermissions.map((perm) => {
                        const permEnum = perm.name as Permission;
                        if (!Object.values(Permission).includes(permEnum)) {
                          return null;
                        }
                        return (
                          <PermissionItem
                            key={perm.id}
                            permission={perm}
                            description={perm.description}
                            isAssigned={true}
                            isDragging={activeId === perm.id}
                            onRemove={() =>
                              removePermission(selectedRole, permEnum)
                            }
                          />
                        );
                      })}
                    </div>
                  </SortableContext>
                )}
              </DroppableZone>
              <p className="text-xs text-muted-foreground">
                {dict.rolePermissionManagement.dragToRemove}
              </p>
            </div>
          </div>

          <DragOverlay>
            {activePermission ? (
              <div className="rounded-lg border bg-card p-3 shadow-lg opacity-90">
                <div className="font-medium text-sm">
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
