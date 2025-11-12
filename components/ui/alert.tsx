import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const alertVariants = cva("w-full rounded-lg border px-3 py-2 text-sm", {
  variants: {
    variant: {
      info: "border-blue-500/30 bg-blue-500/10 text-blue-700 dark:text-blue-300",
      success:
        "border-green-500/30 bg-green-500/10 text-green-700 dark:text-green-300",
      warning:
        "border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-300",
      destructive: "border-destructive/30 bg-destructive/10 text-destructive",
    },
  },
  defaultVariants: {
    variant: "info",
  },
});

type AlertProps = React.HTMLAttributes<HTMLDivElement> &
  VariantProps<typeof alertVariants> & {
    title?: string;
    description?: string;
  };

export function Alert({
  className,
  variant,
  title,
  description,
  children,
  ...props
}: AlertProps) {
  return (
    <div className={cn(alertVariants({ variant }), className)} {...props}>
      {title ? <div className="font-medium leading-6">{title}</div> : null}
      {description ? (
        <div className="mt-1 leading-5 opacity-90">{description}</div>
      ) : null}
      {children}
    </div>
  );
}

export type { AlertProps };
