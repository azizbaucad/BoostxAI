'use client';

import { Sun, Moon } from 'lucide-react';
import { useTheme } from '@/lib/theme-context';
import type { LucideIcon } from 'lucide-react';

type ThemeCode = 'light' | 'dark';

const THEMES: { code: ThemeCode; label: string; Icon: LucideIcon }[] = [
  { code: 'light', label: 'Clair', Icon: Sun },
  { code: 'dark', label: 'Sombre', Icon: Moon },
];

export function ThemeSelector() {
  const { theme, setTheme } = useTheme();

  return (
    <div className="flex flex-col gap-1.5">
      {THEMES.map(({ code, label, Icon }) => (
        <button
          key={code}
          onClick={() => setTheme(code)}
          aria-pressed={theme === code}
          data-testid={`theme-switch-${code}`}
          className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-left transition-all ${
            theme === code
              ? 'bg-brand-500/15 text-brand-300 font-medium border border-brand-500/30'
              : 'text-text-secondary hover:bg-hover-subtle border border-transparent'
          }`}
        >
          <Icon className="h-4 w-4 shrink-0" strokeWidth={2} />
          <span className="flex-1">{label}</span>
          {theme === code && (
            <svg className="h-3.5 w-3.5 text-brand-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          )}
        </button>
      ))}
    </div>
  );
}
