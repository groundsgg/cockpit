import { useDroppable } from "@dnd-kit/core";
import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface DroppableZoneProps {
  id: string;
  children: ReactNode;
  isActive: boolean;
  className?: string;
  ariaLabel: string;
}

export function DroppableZone({
  id,
  children,
  isActive,
  className,
  ariaLabel,
}: DroppableZoneProps) {
  const { setNodeRef } = useDroppable({ id });

  return (
    <div
      ref={setNodeRef}
      className={cn("transition-colors", className, {
        "border-primary bg-primary/5": isActive,
      })}
      role="region"
      aria-label={ariaLabel}
    >
      {children}
    </div>
  );
}
