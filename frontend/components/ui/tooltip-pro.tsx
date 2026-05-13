"use client";

import * as React from "react";
import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { SLIDE_IN_VARIANTS, SPRING_SNAPPY } from "@/lib/motion";

const TooltipProvider = TooltipPrimitive.Provider;

export interface TooltipProProps {
  children: React.ReactNode;
  content: React.ReactNode;
  shortcut?: string[];
  side?: "top" | "right" | "bottom" | "left";
  align?: "start" | "center" | "end";
  delayDuration?: number;
  className?: string;
}

export function TooltipPro({
  children,
  content,
  shortcut,
  side = "top",
  align = "center",
  delayDuration = 200,
  className,
}: TooltipProProps) {
  const [open, setOpen] = React.useState(false);

  return (
    <TooltipProvider>
      <TooltipPrimitive.Root
        open={open}
        onOpenChange={setOpen}
        delayDuration={delayDuration}
      >
        <TooltipPrimitive.Trigger asChild>{children}</TooltipPrimitive.Trigger>
        <AnimatePresence>
          {open && (
            <TooltipPrimitive.Portal forceMount>
              <TooltipPrimitive.Content
                side={side}
                align={align}
                sideOffset={8}
                asChild
                className={cn(
                  "z-[var(--z-tooltip)] pointer-events-none select-none",
                  className
                )}
              >
                <motion.div
                  variants={SLIDE_IN_VARIANTS}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  transition={SPRING_SNAPPY}
                  className="px-3 py-1.5 rounded-md bg-[#0F172A] border border-white/10 shadow-xl flex items-center gap-3"
                >
                  <span className="text-[12px] font-medium text-slate-200">
                    {content}
                  </span>
                  {shortcut && (
                    <div className="flex gap-1">
                      {shortcut.map((key) => (
                        <kbd
                          key={key}
                          className="min-w-[18px] h-[18px] flex items-center justify-center px-1 rounded bg-white/5 border border-white/10 text-[10px] font-mono text-slate-400 uppercase"
                        >
                          {key}
                        </kbd>
                      ))}
                    </div>
                  )}
                  <TooltipPrimitive.Arrow className="fill-[#0F172A] stroke-white/10" />
                </motion.div>
              </TooltipPrimitive.Content>
            </TooltipPrimitive.Portal>
          )}
        </AnimatePresence>
      </TooltipPrimitive.Root>
    </TooltipProvider>
  );
}
