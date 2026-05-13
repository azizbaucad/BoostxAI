"use client";

import * as React from "react";
import { Moon, Sun, Monitor, Check } from "lucide-react";
import { useTheme } from "@/lib/theme-context";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { TooltipPro } from "@/components/ui/tooltip-pro";

export function ThemeSwitcher() {
  const { theme, setTheme } = useTheme();

  const themes = [
    {
      id: "light",
      label: "Clair",
      icon: Sun,
      preview: "bg-[#F8FAFC] border-[#0F172A]/10",
    },
    {
      id: "dark",
      label: "Sombre",
      icon: Moon,
      preview: "bg-[#0A0F1C] border-white/10",
    },
    {
      id: "system",
      label: "Système",
      icon: Monitor,
      preview: "bg-gradient-to-br from-[#F8FAFC] to-[#0A0F1C] border-white/10",
    },
  ] as const;

  const currentTheme = themes.find((t) => t.id === theme) || themes[2];
  const Icon = currentTheme.icon;

  return (
    <DropdownMenu>
      <TooltipPro content="Changer le thème" shortcut={["T"]}>
        <DropdownMenuTrigger asChild>
          <button
            data-testid="theme-toggle"
            className="relative inline-flex items-center justify-center w-10 h-10 rounded-[var(--radius-button)]
              bg-bg-subtle hover:bg-hover-overlay border border-border-base hover:border-border-strong
              transition-all duration-200 outline-none
              focus-visible:ring-2 focus-visible:ring-brand-500/20"
            aria-label="Changer le thème"
          >
            <Icon className="h-[18px] w-[18px] text-text-primary" strokeWidth={2} />
          </button>
        </DropdownMenuTrigger>
      </TooltipPro>
      <DropdownMenuContent align="end" className="w-48">
        {themes.map((t) => (
          <DropdownMenuItem
            key={t.id}
            onClick={() => setTheme(t.id as any)}
            className="flex items-center justify-between gap-2 py-2 cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className={cn("w-4 h-4 rounded-full border shrink-0", t.preview)} />
              <span className="text-sm font-medium">{t.label}</span>
            </div>
            {theme === t.id && <Check className="h-3.5 w-3.5 text-brand-500" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
