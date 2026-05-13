"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, XCircle, AlertTriangle, Info, Lightbulb, X } from "lucide-react";
import { useToastStore, type Toast } from "@/store/toast";

const ICONS = {
  success: <CheckCircle2 className="h-4 w-4 text-success-400 shrink-0" />,
  error: <XCircle className="h-4 w-4 text-danger-400 shrink-0" />,
  warning: <AlertTriangle className="h-4 w-4 text-warning-400 shrink-0" />,
  info: <Info className="h-4 w-4 text-accent-400 shrink-0" />,
  ai: <Lightbulb className="h-4 w-4 text-accent-400 shrink-0" />,
};

const ACCENT = {
  success: "border-l-success-400",
  error: "border-l-danger-400",
  warning: "border-l-warning-400",
  info: "border-l-accent-400",
  ai: "border-l-accent-400",
};

function ToastItem({ toast }: { toast: Toast }) {
  const remove = useToastStore((s) => s.removeToast);
  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 80, scale: 0.96 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 80, scale: 0.94 }}
      transition={{ type: "spring", stiffness: 400, damping: 32 }}
      className={`flex items-start gap-3 w-80 max-w-[90vw] bg-bg-elevated border border-border-base border-l-4 ${ACCENT[toast.variant]} rounded-[var(--radius-base)] p-4 shadow-[0_8px_32px_rgba(0,0,0,0.5)]`}
    >
      {ICONS[toast.variant]}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-text-primary">{toast.title}</p>
        {toast.description && (
          <p className="text-xs text-text-secondary mt-0.5 leading-relaxed">
            {toast.description}
          </p>
        )}
      </div>
      <button
        onClick={() => remove(toast.id)}
        className="text-text-disabled hover:text-text-secondary transition-colors shrink-0 mt-0.5"
        aria-label="Fermer"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </motion.div>
  );
}

export function ToastContainer() {
  const toasts = useToastStore((s) => s.toasts);
  return (
    <div
      aria-live="polite"
      aria-atomic="false"
      className="fixed bottom-6 right-6 z-[500] flex flex-col gap-3 items-end pointer-events-none"
    >
      <AnimatePresence mode="popLayout">
        {toasts.map((t) => (
          <div key={t.id} className="pointer-events-auto">
            <ToastItem toast={t} />
          </div>
        ))}
      </AnimatePresence>
    </div>
  );
}
