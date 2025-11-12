import * as React from "react";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import type { VariantProps } from "class-variance-authority";

type SortDirection = "asc" | "desc";

type SortButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants> & {
    label: string;
    active?: boolean;
    direction?: SortDirection;
  };

export function SortButton({
  className,
  label,
  active = false,
  direction = "asc",
  variant = "ghost",
  size = "sm",
  ...props
}: SortButtonProps) {
  const Icon = active
    ? direction === "asc"
      ? ArrowUp
      : ArrowDown
    : ArrowUpDown;
  return (
    <button
      className={cn(
        buttonVariants({ variant, size }),
        "px-2",
        active ? "text-foreground" : "text-muted-foreground",
        className
      )}
      {...props}
    >
      <span className="mr-1.5">{label}</span>
      <Icon className="size-4" />
    </button>
  );
}

export type { SortButtonProps, SortDirection };
