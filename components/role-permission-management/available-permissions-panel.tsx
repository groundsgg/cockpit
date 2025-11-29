import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { PermissionItem } from "./permission-item";
import { DroppableZone } from "./droppable-zone";
import { PermissionData, RolePermissionDictionary } from "./types";

interface AvailablePermissionsPanelProps {
  dict: RolePermissionDictionary;
  permissions: PermissionData[];
  assignedPermissions: PermissionData[];
  searchQuery: string;
  onSearchChange: (value: string) => void;
  activePermissionId: string | null;
}

export function AvailablePermissionsPanel({
  dict,
  permissions,
  assignedPermissions,
  searchQuery,
  onSearchChange,
  activePermissionId,
}: AvailablePermissionsPanelProps) {
  const isDropActive =
    !!activePermissionId &&
    !assignedPermissions.some(
      (permission) => permission.id === activePermissionId
    );

  return (
    <div className="space-y-2">
      <h3 className="text-sm font-semibold">{dict.availablePermissions}</h3>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
        <Input
          type="text"
          placeholder={dict.searchAvailablePermissions}
          value={searchQuery}
          onChange={(event) => onSearchChange(event.target.value)}
          className="pl-9"
        />
      </div>
      <DroppableZone
        id="available-permissions"
        isActive={isDropActive}
        ariaLabel="Available permissions drop zone"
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
                  isAssigned={false}
                  isDragging={activePermissionId === permission.id}
                />
              ))}
            </div>
          </SortableContext>
        )}
      </DroppableZone>
      <p className="text-xs text-muted-foreground">{dict.dragToAssign}</p>
    </div>
  );
}
