import React from "react";
import { cn } from "@/lib/utils";

export type BadgeTone = "neutral" | "success" | "warning" | "danger" | "info";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
}

// Brand rule: Verde and Naranja are too light for text (3.26 / 2.91:1 on
// white), so the status colour goes on an indicator — a dot, or the icon if
// the badge has one — and the label stays in the neutral text colour.
const tones: Record<BadgeTone, string> = {
  neutral: "before:bg-line-strong [&_svg]:text-fg-muted",
  success: "before:bg-success [&_svg]:text-success",
  warning: "before:bg-warning [&_svg]:text-warning",
  danger: "before:bg-danger [&_svg]:text-danger-fg",
  info: "before:bg-info [&_svg]:text-info",
};

/**
 * Etiqueta de estado. No dependas solo del color: incluye texto (WCAG 1.4.1).
 *
 * @example
 * <Badge tone="success"><Wifi aria-hidden /> En línea</Badge>
 */
const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, tone = "neutral", ...props }, ref) => (
    <span
      ref={ref}
      className={cn(
        "border-line bg-surface text-fg inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap [&_svg]:h-3.5 [&_svg]:w-3.5",
        // status dot, hidden when the badge carries its own icon
        "before:h-2 before:w-2 before:shrink-0 before:rounded-full before:content-[''] has-[svg]:before:hidden",
        tones[tone],
        className,
      )}
      {...props}
    />
  ),
);

Badge.displayName = "Badge";

export { Badge };
