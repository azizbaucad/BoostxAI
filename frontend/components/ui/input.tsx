"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { AlertCircle } from "lucide-react";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: string;
  label?: string;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, error, label, ...props }, ref) => {
    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label className="text-[13px] font-medium text-text-secondary ml-1">
            {label}
          </label>
        )}
        <motion.div
          animate={error ? { x: [-2, 2, -2, 2, 0] } : {}}
          transition={{ duration: 0.4, ease: "easeInOut" }}
          className="relative"
        >
          <input
            type={type}
            className={cn(
              "flex h-10 w-full rounded-[var(--radius-button)] border border-border-base bg-bg-subtle px-3 py-2 text-sm ring-offset-bg-base file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-text-disabled outline-none transition-all duration-200",
              "hover:border-border-strong",
              "focus-visible:ring-2 focus-visible:ring-brand-500/20 focus-visible:border-brand-500/50",
              error && "border-danger-500/50 focus-visible:ring-danger-500/10 focus-visible:border-danger-500",
              className
            )}
            ref={ref}
            {...props}
          />
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8, y: -4 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.8, y: -4 }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-danger-400"
              >
                <AlertCircle className="h-4 w-4" />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
        <AnimatePresence>
          {error && (
            <motion.p
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="text-[11px] font-medium text-danger-400 ml-1 overflow-hidden"
            >
              {error}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    );
  }
);
Input.displayName = "Input";

export { Input };
