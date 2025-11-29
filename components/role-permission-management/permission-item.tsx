import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, X } from "lucide-react";
import { PermissionData } from "./types";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface PermissionItemProps {
  permission: PermissionData;
  description: string | null;
  onRemove?: () => void;
  isAssigned?: boolean;
  isDragging?: boolean;
}

export function PermissionItem({
  permission,
  description,
  onRemove,
  isAssigned = false,
  isDragging = false,
}: PermissionItemProps) {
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
          onClick={(event) => {
            event.stopPropagation();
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
