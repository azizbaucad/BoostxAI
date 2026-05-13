import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import fr from '@/messages/fr.json';
import en from '@/messages/en.json';

export type Locale = 'fr' | 'en';
export const SUPPORTED_LOCALES: Locale[] = ['fr', 'en'];
export const DEFAULT_LOCALE: Locale = 'en';
const STORAGE_KEY = 'boostxai_locale';

export function detectLocale(): Locale {
  if (typeof window === 'undefined') return DEFAULT_LOCALE;
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved && SUPPORTED_LOCALES.includes(saved as Locale)) return saved as Locale;
  const browser = navigator.language?.split('-')[0] ?? '';
  return SUPPORTED_LOCALES.includes(browser as Locale) ? (browser as Locale) : DEFAULT_LOCALE;
}

export function persistLocale(locale: Locale) {
  if (typeof window !== 'undefined') localStorage.setItem(STORAGE_KEY, locale);
}

if (!i18n.isInitialized) {
  i18n.use(initReactI18next).init({
    resources: {
      fr: { translation: fr },
      en: { translation: en },
    },
    lng: DEFAULT_LOCALE,
    fallbackLng: DEFAULT_LOCALE,
    supportedLngs: SUPPORTED_LOCALES,
    interpolation: { escapeValue: false },
    initImmediate: false,
    react: { useSuspense: false },
  } as any);
}

export default i18n;
