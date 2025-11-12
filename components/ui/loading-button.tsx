import * as React from "react";
import { cn } from "@/lib/utils";
import { Button, buttonVariants } from "@/components/ui/button";
import type { VariantProps } from "class-variance-authority";
import { Spinner, type SpinnerSize } from "@/components/ui/spinner";

type LoadingButtonProps = React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    isLoading?: boolean;
    loadingText?: string;
    spinnerSize?: SpinnerSize;
  };

export function LoadingButton({
  className,
  variant,
  size,
  isLoading = false,
  loadingText,
  spinnerSize = "sm",
  disabled,
  children,
  ...props
}: LoadingButtonProps) {
  return (
    <Button
      className={cn(className)}
      variant={variant}
      size={size}
      disabled={isLoading || disabled}
      {...props}
    >
      {isLoading ? <Spinner size={spinnerSize} /> : null}
      {isLoading && loadingText ? loadingText : children}
    </Button>
  );
}

export type { LoadingButtonProps };
