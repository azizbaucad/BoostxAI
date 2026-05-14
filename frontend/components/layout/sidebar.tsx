"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  List,
  Sparkles,
  CalendarDays,
  BarChart3,
  TrendingUp,
  Users,
  Settings,
  CreditCard,
  ChevronLeft,
  ChevronRight,
  Users as UsersIcon,
  Search,
  Globe,
  SunMoon,
  X,
} from "lucide-react";
import { useUIStore } from "@/store/ui";
import { useAuthStore } from "@/store/auth";
import { LanguageSwitcher } from "@/components/ui/language-switcher";
import { ThemeSelector } from "@/components/ui/theme-selector";
import { TooltipPro } from "@/components/ui/tooltip-pro";

export function Sidebar() {
  const { t } = useTranslation();
  const { userName, brandName, plan, credits, initialized, init } = useAuthStore();
  const [collapsed, setCollapsed] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [themeOpen, setThemeOpen] = useState(false);
  const pathname = usePathname();
  const setCommandPaletteOpen = useUIStore((s) => s.setCommandPaletteOpen);
  const mobileSidebarOpen = useUIStore((s) => s.mobileSidebarOpen);
  const setMobileSidebarOpen = useUIStore((s) => s.setMobileSidebarOpen);

  useEffect(() => {
    if (!initialized) init();
  }, [initialized, init]);

  const displayName = userName || "—";
  const displayBrand = brandName || "My Brand";
  const displayPlan = initialized ? (plan || "Starter") : "—";
  const displayCredits = initialized ? (credits ?? 0) : "—";

  const NAV_ITEMS = [
    { href: "/dashboard", icon: LayoutDashboard, label: t("nav.dashboard") },
    { href: "/content", icon: Sparkles, label: t("nav.content"), exact: true },
    { href: "/content/list", icon: List, label: t("nav.contentList") },
    { href: "/calendar", icon: CalendarDays, label: t("nav.calendar") },
    { href: "/analytics", icon: BarChart3, label: t("nav.analytics") },
    { href: "/viral-predictor", icon: TrendingUp, label: t("nav.viralPredictor") },
  ];

  const WORKSPACE_ITEMS = [
    { href: "/team", icon: Users, label: t("nav.team") },
    { href: "/settings/brand-voice", icon: Settings, label: t("nav.settings") },
    { href: "/billing", icon: CreditCard, label: t("nav.billing") },
  ];

  const sidebarContent = (isMobile: boolean) => (
    <>
      {/* Logo */}
      <div className="flex items-center justify-between px-4 h-16 border-b border-border-strong">
        {(!collapsed || isMobile) && (
          <span className="font-display font-bold text-lg text-text-primary tracking-tight">
            Boost<span className="text-brand-500">x</span>AI
          </span>
        )}
        {collapsed && !isMobile && <UsersIcon className="h-5 w-5 text-brand-500 mx-auto" />}
        {isMobile ? (
          <button
            onClick={() => setMobileSidebarOpen(false)}
            className="h-7 w-7 rounded-[var(--radius-button)] flex items-center justify-center text-text-tertiary hover:text-text-primary hover:bg-hover-overlay transition-colors"
            aria-label="Close menu"
          >
            <X className="h-4 w-4" />
          </button>
        ) : (
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="h-7 w-7 rounded-[var(--radius-button)] flex items-center justify-center text-text-tertiary hover:text-text-primary hover:bg-hover-overlay transition-colors"
            aria-label={collapsed ? t("nav.expand") : t("nav.collapse")}
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>
        )}
      </div>

      {/* Brand selector */}
      {(!collapsed || isMobile) && (
        <div className="px-3 py-3 border-b border-border-strong">
          <button className="w-full flex items-center gap-2.5 px-3 py-2 rounded-[var(--radius-button)] bg-bg-subtle hover:bg-hover-overlay transition-colors text-left">
            <span className="h-6 w-6 rounded-full bg-brand-500/20 flex items-center justify-center shrink-0">
              <span className="text-brand-500 text-xs font-bold">{displayBrand[0]?.toUpperCase()}</span>
            </span>
            <span className="text-sm font-medium text-text-primary truncate flex-1">{displayBrand}</span>
            <svg className="h-3.5 w-3.5 text-text-tertiary shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
        </div>
      )}

      {/* Cmd+K search */}
      {(!collapsed || isMobile) && (
        <div className="px-3 py-2 border-b border-border-strong">
          <button
            onClick={() => setCommandPaletteOpen(true)}
            className="w-full flex items-center gap-2 px-3 py-1.5 rounded-[var(--radius-button)] bg-bg-subtle hover:bg-hover-overlay transition-colors text-left"
            aria-label="Open quick actions"
          >
            <Search className="h-3.5 w-3.5 text-text-disabled" />
            <span className="flex-1 text-xs text-text-disabled">{t("nav.search")}</span>
            <kbd className="text-[10px] font-mono text-text-disabled bg-bg-base border border-border-base rounded px-1">⌘K</kbd>
          </button>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 px-2 py-4 space-y-0.5 overflow-y-auto">
        {(!collapsed || isMobile) && (
          <p className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-widest text-text-disabled">
            {t("nav.sections.navigation")}
          </p>
        )}
        {NAV_ITEMS.map(({ href, icon: Icon, label, exact }) => {
          const active = exact
            ? pathname === href
            : pathname === href || pathname.startsWith(href + "/");
          const content = (
            <Link
              key={href}
              href={href}
              onClick={() => isMobile && setMobileSidebarOpen(false)}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-[var(--radius-button)] text-xs transition-all duration-150 group relative",
                active
                  ? "bg-brand-500/10 text-brand-400 border-l-2 border-brand-500 pl-[10px]"
                  : "text-text-secondary hover:text-text-primary hover:bg-[var(--color-sidebar-item-hover,var(--color-hover-subtle))]"
              )}
            >
              <Icon className={cn("h-4 w-4 shrink-0", active ? "text-brand-500" : "")} />
              {(!collapsed || isMobile) && <span className="font-medium text-xs">{label}</span>}
            </Link>
          );

          if (collapsed && !isMobile) {
            return (
              <TooltipPro key={href} content={label} side="right">
                {content}
              </TooltipPro>
            );
          }

          return content;
        })}

        <div className="my-3 border-t border-border-strong" />

        {(!collapsed || isMobile) && (
          <p className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-widest text-text-disabled">
            {t("nav.sections.workspace")}
          </p>
        )}
        {WORKSPACE_ITEMS.map(({ href, icon: Icon, label }) => {
          const active = pathname === href;
          const content = (
            <Link
              key={href}
              href={href}
              onClick={() => isMobile && setMobileSidebarOpen(false)}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-[var(--radius-button)] text-xs transition-all duration-150",
                active
                  ? "bg-brand-500/10 text-brand-400 border-l-2 border-brand-500 pl-[10px]"
                  : "text-text-secondary hover:text-text-primary hover:bg-[var(--color-sidebar-item-hover,var(--color-hover-subtle))]"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {(!collapsed || isMobile) && <span className="font-medium text-xs">{label}</span>}
            </Link>
          );

          if (collapsed && !isMobile) {
            return (
              <TooltipPro key={href} content={label} side="right">
                {content}
              </TooltipPro>
            );
          }

          return content;
        })}
      </nav>

      {/* Theme + Language switchers */}
      <div className="border-t border-border-strong px-3 py-2.5">
        {collapsed && !isMobile ? (
          <div className="flex flex-col items-center gap-2">
            <button
              onClick={() => setThemeOpen(!themeOpen)}
              className="h-8 w-8 rounded-[var(--radius-button)] flex items-center justify-center text-text-tertiary hover:text-text-primary hover:bg-hover-overlay transition-colors"
              aria-label="Thème"
              title="Thème"
            >
              <SunMoon className="h-4 w-4" />
            </button>
            <button
              onClick={() => setLangOpen(!langOpen)}
              className="h-8 w-8 rounded-[var(--radius-button)] flex items-center justify-center text-text-tertiary hover:text-text-primary hover:bg-hover-overlay transition-colors"
              aria-label={t("common.language")}
              title={t("common.language")}
            >
              <Globe className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <div className="space-y-1.5">
            {/* Theme */}
            <button
              onClick={() => setThemeOpen(!themeOpen)}
              className="w-full flex items-center gap-2 px-2 py-1.5 rounded-[var(--radius-button)] text-xs text-text-tertiary hover:text-text-secondary hover:bg-hover-subtle transition-colors"
              aria-label="Thème"
            >
              <SunMoon className="h-3.5 w-3.5 shrink-0" />
              <span className="flex-1 text-left">Thème</span>
              <svg
                className={cn("h-3 w-3 transition-transform", themeOpen ? "rotate-180" : "")}
                fill="none" viewBox="0 0 24 24" stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            {themeOpen && (
              <div className="pl-1 pr-1">
                <ThemeSelector />
              </div>
            )}
            {/* Language */}
            <button
              onClick={() => setLangOpen(!langOpen)}
              className="w-full flex items-center gap-2 px-2 py-1.5 rounded-[var(--radius-button)] text-xs text-text-tertiary hover:text-text-secondary hover:bg-hover-subtle transition-colors"
              aria-label={t("common.language")}
            >
              <Globe className="h-3.5 w-3.5 shrink-0" />
              <span className="flex-1 text-left">{t("common.language")}</span>
              <svg
                className={cn("h-3 w-3 transition-transform", langOpen ? "rotate-180" : "")}
                fill="none" viewBox="0 0 24 24" stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            {langOpen && (
              <div className="pl-1 pr-1">
                <LanguageSwitcher />
              </div>
            )}
          </div>
        )}
      </div>

      {/* User profile */}
      <div className="border-t border-border-strong p-3">
        {collapsed && !isMobile ? (
          <div className="flex justify-center">
            <div className="h-8 w-8 rounded-full bg-brand-500/20 flex items-center justify-center">
              <span className="text-brand-400 text-xs font-bold">{displayName[0]?.toUpperCase() ?? '?'}</span>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2.5 px-2 py-1.5 rounded-lg hover:bg-hover-subtle transition-colors cursor-pointer">
            <div className="h-8 w-8 rounded-full bg-brand-500/20 flex items-center justify-center shrink-0">
              <span className="text-brand-400 text-sm font-bold">{displayName[0]?.toUpperCase() ?? '?'}</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-text-primary truncate">{displayName}</p>
              <p className="text-xs text-text-tertiary truncate">
                {displayPlan} · {displayCredits} {t("billing.credits")}
              </p>
            </div>
          </div>
        )}
      </div>
    </>
  );

  return (
    <>
      {/* Mobile overlay backdrop — z-[250] so it's below the drawer */}
      {mobileSidebarOpen && (
        <div
          className="fixed inset-0 z-[250] bg-black/60 backdrop-blur-sm md:hidden"
          onClick={() => setMobileSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Mobile drawer — z-[260] so close button is above the overlay */}
      {mobileSidebarOpen && (
        <aside
          className="fixed inset-y-0 left-0 z-[260] w-72 flex flex-col bg-[var(--color-sidebar-bg,var(--color-bg-elevated))] border-r border-[var(--color-sidebar-border,var(--color-border-base))] md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          {sidebarContent(true)}
        </aside>
      )}

      {/* Desktop sidebar */}
      <aside
        className={cn(
          "hidden md:flex flex-col h-screen sticky top-0 bg-[var(--color-sidebar-bg,var(--color-surface))] border-r border-[var(--color-sidebar-border,var(--color-border-strong))] transition-[width] duration-200 ease-out shrink-0",
          collapsed ? "w-16" : "w-60"
        )}
      >
        {sidebarContent(false)}
      </aside>
    </>
  );
}
