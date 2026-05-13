"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { motion, HTMLMotionProps } from "framer-motion";
import { cn } from "@/lib/utils";
import { SPRING_SNAPPY } from "@/lib/motion";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-[var(--radius-button)] font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/20 focus-visible:border-brand-500/50 disabled:pointer-events-none disabled:opacity-40 select-none outline-none active:scale-[0.98]",
  {
    variants: {
      variant: {
        primary:
          "bg-brand-500 text-text-inverse hover:bg-brand-600 border border-brand-400/20",
        secondary:
          "bg-bg-subtle border border-border-strong text-text-primary hover:bg-hover-overlay hover:border-border-strong active:bg-hover-subtle",
        accent:
          "bg-accent-500 text-white hover:bg-accent-600 border border-accent-400/20",
        danger:
          "bg-danger-500/10 border border-danger-500/30 text-danger-400 hover:bg-danger-500/20",
        outline:
          "bg-transparent border border-border-base text-text-primary hover:bg-hover-overlay active:bg-hover-subtle",
        ghost:
          "bg-transparent text-text-secondary hover:text-text-primary hover:bg-hover-subtle",
      },
      size: {
        sm: "h-8 px-3.5 text-[13px]",
        md: "h-10 px-5 text-[15px]",
        lg: "h-12 px-6 text-base",
        xl: "h-14 px-8 text-lg",
        icon: "h-8 w-8 p-0",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

export interface ButtonProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onAnimationStart" | "onDragStart" | "onDragEnd" | "onDrag">,
    VariantProps<typeof buttonVariants> {
  loading?: boolean;
  motionProps?: HTMLMotionProps<"button">;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, loading, children, disabled, motionProps, ...props }, ref) => {
    return (
      <motion.button
        ref={ref as any}
        whileTap={{ scale: 0.98 }}
        transition={SPRING_SNAPPY}
        className={cn(buttonVariants({ variant, size, className }))}
        disabled={disabled || loading}
        {...(motionProps as any)}
        {...props}
      >
        {loading ? (
          <span className="flex items-center gap-2">
            <span className="h-4 w-4 rounded-full border-2 border-current border-t-transparent animate-spin" />
            {children}
          </span>
        ) : (
          children
        )}
      </motion.button>
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
