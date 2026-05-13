'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { WifiOff, RefreshCw, FileText, BarChart3, Calendar } from 'lucide-react';

const CACHED_FEATURES = [
  { icon: BarChart3, label: 'Dashboard', desc: 'Previously loaded data' },
  { icon: FileText,       label: 'Content drafts', desc: 'Saved locally' },
  { icon: Calendar,  label: 'Calendar',  desc: 'Upcoming schedule' },
];

export default function OfflinePage() {
  const router = useRouter();
  const [retrying, setRetrying] = useState(false);
  const [isOnline, setIsOnline] = useState(false);

  useEffect(() => {
    setIsOnline(navigator.onLine);
    function handleOnline() {
      setIsOnline(true);
      router.push('/dashboard');
    }
    window.addEventListener('online', handleOnline);
    return () => window.removeEventListener('online', handleOnline);
  }, [router]);

  async function handleRetry() {
    setRetrying(true);
    try {
      const res = await fetch('/', { cache: 'no-store' });
      if (res.ok) router.push('/dashboard');
      else setRetrying(false);
    } catch {
      setRetrying(false);
    }
  }

  return (
    <div className="min-h-screen bg-bg-base flex flex-col items-center justify-center px-4 py-16">
      <div className="w-full max-w-md space-y-8">

        {/* Icon & headline */}
        <div className="text-center space-y-4">
          <div className="relative inline-flex">
            <div className="h-20 w-20 rounded-[var(--radius-base)] bg-brand-500/10 border border-brand-500/20 flex items-center justify-center mx-auto">
              <WifiOff className="h-9 w-9 text-brand-400" />
            </div>
            <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-error-500 border-2 border-bg-base" />
          </div>
          <div>
            <h1 className="text-2xl font-display font-bold text-text-primary">You&apos;re offline</h1>
            <p className="text-text-secondary text-sm mt-2 leading-relaxed max-w-xs mx-auto">
              BoostxAI nécessite une connexion internet pour générer du contenu et synchroniser les analyses. Vous pouvez consulter les données mises en cache en attendant.
            </p>
          </div>
        </div>

        {/* Cached content available */}
        <div className="rounded-[var(--radius-base)] border border-border-base bg-bg-elevated overflow-hidden">
          <div className="px-4 py-3 border-b border-border-base bg-bg-subtle">
            <p className="text-xs font-semibold uppercase tracking-widest text-text-disabled">
              Available offline
            </p>
          </div>
          <div className="divide-y divide-border-base/50">
            {CACHED_FEATURES.map(({ icon: Icon, label, desc }) => (
              <div key={label} className="flex items-center gap-3 px-4 py-3">
                <div className="h-8 w-8 rounded-lg bg-brand-500/10 flex items-center justify-center shrink-0">
                  <Icon className="h-4 w-4 text-brand-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-text-primary">{label}</p>
                  <p className="text-xs text-text-tertiary">{desc}</p>
                </div>
                <span className="text-[10px] font-semibold text-success-400 bg-success-500/10 px-2 py-0.5 rounded-full">
                  Cached
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Retry */}
        <div className="space-y-3">
          <button
            onClick={handleRetry}
            disabled={retrying || isOnline}
            className="w-full inline-flex items-center justify-center gap-2 h-11 rounded-[var(--radius-button)] bg-brand-500 text-text-inverse font-semibold text-sm hover:bg-brand-600 active:bg-brand-700 transition-colors disabled:opacity-50 disabled:cursor-wait"
          >
            <RefreshCw className={`h-4 w-4 ${retrying ? 'animate-spin' : ''}`} />
            {retrying ? 'Checking connection…' : isOnline ? 'Connection restored — redirecting…' : 'Try again'}
          </button>

          <p className="text-center text-xs text-text-disabled">
            The page will reload automatically once you&apos;re back online.
          </p>
        </div>

        {/* Brand */}
        <div className="text-center">
          <span className="font-display font-bold text-text-tertiary text-sm">
            Boost<span className="text-brand-500">x</span>AI
          </span>
        </div>
      </div>
    </div>
  );
}
