"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";
import { LayoutDashboard, Sparkles, CalendarDays, BarChart3, Menu, TrendingUp } from "lucide-react";
import { useUIStore } from "@/store/ui";

export function BottomNav() {
  const pathname = usePathname();
  const { t } = useTranslation();
  const setMobileSidebarOpen = useUIStore((s) => s.setMobileSidebarOpen);

  const NAV_ITEMS = [
    { href: "/dashboard", icon: LayoutDashboard, label: t("nav.bottomLabels.dashboard") },
    { href: "/content", icon: Sparkles, label: t("nav.bottomLabels.content") },
    { href: "/calendar", icon: CalendarDays, label: t("nav.bottomLabels.calendar") },
    { href: "/analytics", icon: BarChart3, label: t("nav.bottomLabels.analytics") },
    { href: "/viral-predictor", icon: TrendingUp, label: t("nav.bottomLabels.viralPredictor") },
  ];

  return (
    <nav
      className="flex md:hidden fixed bottom-0 inset-x-0 z-[200] bg-bg-elevated border-t border-border-base"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      aria-label="Navigation mobile"
    >
      <div className="flex items-center justify-around w-full h-16">
        {NAV_ITEMS.map(({ href, icon: Icon, label }) => {
          const active = pathname === href || pathname.startsWith(href + "/");
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex flex-col items-center justify-center gap-1 flex-1 min-h-[44px] h-full min-w-[44px] transition-colors relative group",
                active ? "text-brand-400" : "text-text-tertiary hover:text-text-secondary"
              )}
              aria-current={active ? "page" : undefined}
            >
              {active && (
                <span className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 rounded-full bg-brand-500" />
              )}
              <Icon
                className={cn(
                  "h-5 w-5 transition-transform duration-150",
                  active ? "scale-110" : "group-hover:scale-105"
                )}
              />
              <span className="text-xs font-medium leading-none">{label}</span>
            </Link>
          );
        })}
        <button
          onClick={() => setMobileSidebarOpen(true)}
          className="flex flex-col items-center justify-center gap-1 flex-1 min-h-[44px] h-full min-w-[44px] transition-colors text-text-tertiary hover:text-text-secondary"
          aria-label={t("nav.menu")}
        >
          <Menu className="h-5 w-5" />
          <span className="text-xs font-medium leading-none">{t("nav.menu")}</span>
        </button>
      </div>
    </nav>
  );
}
