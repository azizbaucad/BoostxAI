"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ThemeSwitcher } from "@/components/ui/theme-switcher";
import { useUIStore } from "@/store/ui";
import { useAuthStore } from "@/store/auth";
import { toast } from "@/store/toast";
import { Edit3, Lightbulb, Search } from "lucide-react";
import { useRouter } from "next/navigation";

export function DashboardHeader() {
  const setCommandPaletteOpen = useUIStore((s) => s.setCommandPaletteOpen);
  const router = useRouter();
  const { userName, brandName, initialized, init } = useAuthStore();

  useEffect(() => {
    if (!initialized) init();
  }, [initialized, init]);

  const firstName = userName ? userName.split(' ')[0] : null;
  const greeting = firstName ? `Hi ${firstName} ✦` : 'Dashboard ✦';
  const subtitle = brandName || 'BoostxAI';

  const today = new Intl.DateTimeFormat('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }).format(new Date());

  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 backdrop-blur-sm bg-transparent">
      <div>
        <h1 className="text-xl md:text-2xl font-display font-bold text-text-primary">
          {greeting}
        </h1>
        <p className="text-text-secondary text-sm mt-0.5">
          {subtitle} · {today}
        </p>
      </div>
      <div className="flex items-center gap-2">
        <button
          onClick={() => setCommandPaletteOpen(true)}
          className="cursor-pointer hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-[var(--radius-button)] bg-bg-subtle border border-border-base text-xs text-text-tertiary hover:text-text-secondary hover:border-border-strong transition-colors"
        >
          <Search className="h-3.5 w-3.5" />
          Quick actions…
          <kbd className="font-mono text-[10px] bg-bg-base border border-border-base rounded px-1">⌘K</kbd>
        </button>
        <ThemeSwitcher />
        <Button
          variant="primary"
          size="sm"
          className="cursor-pointer gap-2 shrink-0 whitespace-nowrap"
          onClick={() => {
            toast({ variant: "ai", title: "AI Editor open", description: "Create your next viral post." });
            router.push("/content");
          }}
        >
          <Edit3 className="h-4 w-4" />
          <span className="hidden sm:inline">Create content</span>
        </Button>
      </div>
    </div>
  );
}

export function AIInsightButton({ label }: { label: string }) {
  return (
    <Button
      variant="accent"
      size="sm"
      className="cursor-pointer w-full gap-1"
      onClick={() =>
        toast({
          variant: "ai",
          title: "Trend detected",
          description: "#AfricanStartup — Create an optimised post now.",
          duration: 6000,
        })
      }
    >
      <Lightbulb className="h-3.5 w-3.5" />
      {label}
    </Button>
  );
}
