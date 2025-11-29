import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { Search } from "lucide-react";
import { Permission } from "@/lib/permissions";
import { Input } from "@/components/ui/input";
import { PermissionItem } from "./permission-item";
import { DroppableZone } from "./droppable-zone";
import { PermissionData, RolePermissionDictionary } from "./types";

interface AssignedPermissionsPanelProps {
  dict: RolePermissionDictionary;
  permissions: PermissionData[];
  searchQuery: string;
  onSearchChange: (value: string) => void;
  activePermissionId: string | null;
  roleLabel: string;
  onRemovePermission: (permission: Permission) => void;
}

export function AssignedPermissionsPanel({
  dict,
  permissions,
  searchQuery,
  onSearchChange,
  activePermissionId,
  roleLabel,
  onRemovePermission,
}: AssignedPermissionsPanelProps) {
  const isDropActive =
    !!activePermissionId &&
    permissions.some((permission) => permission.id === activePermissionId);

  return (
    <div className="space-y-2">
      <h3 className="text-sm font-semibold">
        {dict.assignedPermissions} ({roleLabel})
      </h3>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
        <Input
          type="text"
          placeholder={dict.searchAssignedPermissions}
          value={searchQuery}
          onChange={(event) => onSearchChange(event.target.value)}
          className="pl-9"
        />
      </div>
      <DroppableZone
        id="assigned-permissions"
        isActive={isDropActive}
        ariaLabel={`Assigned permissions for ${roleLabel} role`}
        className="rounded-lg border-2 border-dashed border-muted bg-muted/20 h-[500px] overflow-y-auto p-4"
      >
        {permissions.length === 0 ? (
          <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
            {dict.noPermissions}
          </div>
        ) : (
          <SortableContext
            items={permissions.map((permission) => permission.id)}
            strategy={verticalListSortingStrategy}
          >
            <div className="space-y-2">
              {permissions.map((permission) => (
                <PermissionItem
                  key={permission.id}
                  permission={permission}
                  description={permission.description}
                  isAssigned
                  isDragging={activePermissionId === permission.id}
                  onRemove={() =>
                    onRemovePermission(permission.name as Permission)
                  }
                />
              ))}
            </div>
          </SortableContext>
        )}
      </DroppableZone>
      <p className="text-xs text-muted-foreground">{dict.dragToRemove}</p>
    </div>
  );
}
