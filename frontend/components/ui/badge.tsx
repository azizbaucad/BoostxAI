import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors",
  {
    variants: {
      variant: {
        default: "bg-bg-subtle text-text-secondary border border-border-base",        secondary: "bg-bg-subtle text-text-secondary border border-border-strong",        brand: "bg-brand-500/15 text-brand-400 border border-brand-500/30",
        accent: "bg-accent-500/15 text-accent-400 border border-accent-500/30",
        success: "bg-success-500/15 text-success-400 border border-success-500/30",
        warning: "bg-warning-500/15 text-warning-400 border border-warning-500/30",
        danger: "bg-danger-500/15 text-danger-400 border border-danger-500/30",
        scheduled: "bg-[#A78BFA]/15 text-[#A78BFA] border border-[#A78BFA]/30",
        draft: "bg-text-tertiary/15 text-text-tertiary border border-text-tertiary/30",
      },
    },
    defaultVariants: { variant: "default" },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
