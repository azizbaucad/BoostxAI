"use client";

import { useEffect, useState, useCallback } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Sparkles,
  CalendarDays,
  BarChart3,
  Users,
  Settings,
  CreditCard,
  Search,
  ArrowRight,
  FileText,
  TrendingUp,
} from "lucide-react";
import { useUIStore } from "@/store/ui";
import { toast } from "@/store/toast";
import { cn } from "@/lib/utils";

const COMMANDS: Array<{ group: string; items: CommandItem[] }> = [
  {
    group: "Navigation",
    items: [
      { label: "Vue d'ensemble", icon: LayoutDashboard, href: "/dashboard", shortcut: "G D" },
      { label: "Créer du contenu", icon: Sparkles, href: "/content", shortcut: "G C" },
      { label: "Calendrier éditorial", icon: CalendarDays, href: "/calendar", shortcut: "G K" },
      { label: "Analytics Hub", icon: BarChart3, href: "/analytics", shortcut: "G A" },
      { label: "Viral Predictor", icon: TrendingUp, href: "/viral-predictor", shortcut: "G V" },
    ],
  },
  {
    group: "Actions rapides",
    items: [
      { label: "Nouveau post", icon: FileText, action: "new-post", shortcut: "N" },
      { label: "Analyser un post", icon: TrendingUp, action: "analyze", shortcut: "A" },
    ],
  },
  {
    group: "Workspace",
    items: [
      { label: "Équipe", icon: Users, href: "/team" },
      { label: "Paramètres marque", icon: Settings, href: "/settings/brand-voice" },
      { label: "Abonnement", icon: CreditCard, href: "/billing" },
    ],
  },
];

interface CommandItem {
  label: string;
  icon: React.ElementType;
  href?: string;
  action?: string;
  shortcut?: string;
}

export function CommandPalette() {
  const open = useUIStore((s) => s.commandPaletteOpen);
  const setOpen = useUIStore((s) => s.setCommandPaletteOpen);
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(0);

  const allItems: CommandItem[] = COMMANDS.flatMap((g) => g.items);

  const filtered = query.trim()
    ? allItems.filter((i) => i.label.toLowerCase().includes(query.toLowerCase()))
    : allItems;

  const execute = useCallback(
    (item: CommandItem) => {
      setOpen(false);
      setQuery("");
      if (item.href) {
        router.push(item.href);
      } else if (item.action === "new-post") {
        router.push("/content");
        setTimeout(() => toast({ variant: "ai", title: "Nouveau post", description: "L'éditeur IA est prêt." }), 300);
      } else if (item.action === "analyze") {
        router.push("/viral-predictor");
      }
    },
    [router, setOpen]
  );

  useEffect(() => {
    setSelected(0);
  }, [query]);

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setOpen(!open);
        return;
      }
      if (!open) return;
      if (e.key === "Escape") { setOpen(false); setQuery(""); }
      if (e.key === "ArrowDown") { e.preventDefault(); setSelected((s) => Math.min(s + 1, filtered.length - 1)); }
      if (e.key === "ArrowUp") { e.preventDefault(); setSelected((s) => Math.max(s - 1, 0)); }
      if (e.key === "Enter" && filtered[selected]) execute(filtered[selected]);
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, filtered, selected, execute, setOpen]);

  const groupedFiltered = query.trim()
    ? [{ group: "Résultats", items: filtered }]
    : COMMANDS.map((g) => ({ ...g, items: g.items }));

  let globalIdx = -1;

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 z-[300] bg-black/60 backdrop-blur-sm"
            onClick={() => { setOpen(false); setQuery(""); }}
          />
          {/* Panel */}
          <motion.div
            key="panel"
            initial={{ opacity: 0, scale: 0.97, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -8 }}
            transition={{ type: "spring", stiffness: 500, damping: 38 }}
            className="fixed top-[18%] left-1/2 -translate-x-1/2 z-[301] w-full max-w-lg"
          >
            <div className="bg-bg-elevated/90 backdrop-blur-xl border border-border-strong rounded-2xl shadow-[0_28px_90px_rgba(0,0,0,0.75)] ring-1 ring-border-base overflow-hidden">
              {/* Search bar */}
              <div className="flex items-center gap-3 px-4 py-3 border-b border-border-base">
                <Search className="h-4 w-4 text-text-disabled shrink-0" />
                <input
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Rechercher une action ou une page…"
                  className="flex-1 bg-transparent text-sm text-text-primary placeholder:text-text-disabled focus:outline-none"
                />
                <kbd className="text-[10px] text-text-disabled bg-bg-subtle border border-border-base rounded px-1.5 py-0.5 font-mono">
                  ESC
                </kbd>
              </div>

              {/* Results */}
              <div className="max-h-80 overflow-y-auto py-2">
                {filtered.length === 0 ? (
                  <p className="text-sm text-text-disabled text-center py-8">
                    Aucun résultat pour « {query} »
                  </p>
                ) : (
                  groupedFiltered.map((group) => (
                    <div key={group.group}>
                      <p className="px-4 py-1.5 text-[10px] font-semibold uppercase tracking-widest text-text-disabled">
                        {group.group}
                      </p>
                      {group.items.map((item) => {
                        globalIdx++;
                        const idx = globalIdx;
                        const isSelected = idx === selected;
                        return (
                          <button
                            key={item.label}
                            onClick={() => execute(item)}
                            onMouseEnter={() => setSelected(idx)}
                            className={cn(
                              "w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors text-left",
                              isSelected
                                ? "bg-brand-500/10 text-text-primary"
                                : "text-text-secondary hover:text-text-primary"
                            )}
                          >
                            <item.icon
                              className={cn(
                                "h-4 w-4 shrink-0",
                                isSelected ? "text-brand-400" : "text-text-tertiary"
                              )}
                            />
                            <span className="flex-1">{item.label}</span>
                            {item.shortcut && (
                              <kbd className="text-[10px] text-text-disabled font-mono hidden sm:block">
                                {item.shortcut}
                              </kbd>
                            )}
                            {isSelected && (
                              <ArrowRight className="h-3.5 w-3.5 text-brand-400" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  ))
                )}
              </div>

              {/* Footer */}
              <div className="border-t border-border-base px-4 py-2 flex items-center gap-4 text-[10px] text-text-disabled">
                <span><kbd className="font-mono">↑↓</kbd> Naviguer</span>
                <span><kbd className="font-mono">↵</kbd> Ouvrir</span>
                <span><kbd className="font-mono">⌘K</kbd> Fermer</span>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
