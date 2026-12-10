import React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const spinnerVariants = cva("animate-spin rounded-full", {
  variants: {
    size: {
      sm: "h-4 w-4 border-2",
      md: "h-6 w-6 border-[3px]",
      lg: "h-10 w-10 border-4",
      xl: "h-16 w-16 border-4",
    },
    color: {
      primary: "border-line border-t-accent",
      white: "border-white/30 border-t-white",
      info: "border-line border-t-info",
      success: "border-line border-t-brand-verde",
      warning: "border-line border-t-brand-naranja",
      danger: "border-line border-t-danger",
      neutral: "border-line border-t-fg-muted",
    },
  },
  defaultVariants: {
    size: "md",
    color: "primary",
  },
});

export interface SpinnerProps extends VariantProps<typeof spinnerVariants> {
  className?: string;
  label?: string;
}

export const Spinner = React.forwardRef<HTMLDivElement, SpinnerProps>(
  ({ className, size, color, label = "Cargando...", ...props }, ref) => {
    return (
      <div className="inline-flex items-center justify-center" role="status">
        <div
          ref={ref}
          className={cn(spinnerVariants({ size, color, className }))}
          {...props}
        />
        <span className="sr-only">{label}</span>
      </div>
    );
  }
);

Spinner.displayName = "Spinner";
