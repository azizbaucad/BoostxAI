'use client';

import { useTranslation } from 'react-i18next';
import { persistLocale, type Locale } from '@/lib/i18n';

const LOCALES: { code: Locale; label: string; flag: string }[] = [
  { code: 'fr', label: 'Français', flag: '🇫🇷' },
  { code: 'en', label: 'English', flag: '🇬🇧' },
];

interface LanguageSwitcherProps {
  /** compact: pill chips inline — for sidebar footer */
  compact?: boolean;
}

export function LanguageSwitcher({ compact = false }: LanguageSwitcherProps) {
  const { i18n } = useTranslation();
  const current = (i18n.language?.split('-')[0] || 'fr') as Locale;

  function change(code: Locale) {
    i18n.changeLanguage(code);
    persistLocale(code);
  }

  if (compact) {
    return (
      <div className="flex items-center gap-1">
        {LOCALES.map((l) => (
          <button
            key={l.code}
            onClick={() => change(l.code)}
            title={l.label}
            aria-pressed={current === l.code}
            data-testid={`lang-switch-${l.code}`}
            className={`flex items-center gap-1 text-xs px-2 py-1 rounded-md transition-all ${
              current === l.code
                ? 'bg-brand-500/20 text-brand-300 font-semibold ring-1 ring-brand-500/40'
                : 'text-text-tertiary hover:text-text-secondary hover:bg-hover-overlay'
            }`}
          >
            <span>{l.flag}</span>
            <span>{l.code.toUpperCase()}</span>
          </button>
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1.5">
      {LOCALES.map((l) => (
        <button
          key={l.code}
          onClick={() => change(l.code)}
          aria-pressed={current === l.code}
          data-testid={`lang-switch-${l.code}`}
          className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-left transition-all ${
            current === l.code
              ? 'bg-brand-500/15 text-brand-300 font-medium border border-brand-500/30'
              : 'text-text-secondary hover:bg-hover-subtle border border-transparent'
          }`}
        >
          <span className="text-base">{l.flag}</span>
          <span className="flex-1">{l.label}</span>
          {current === l.code && (
            <svg className="h-3.5 w-3.5 text-brand-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          )}
        </button>
      ))}
    </div>
  );
}
