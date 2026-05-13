'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { Button, buttonVariants } from '@/components/ui/button';
import { api, ApiError } from '@/lib/api';
import { track } from '@/lib/posthog';
import { cn } from '@/lib/utils';

export default function ForgotPasswordPage() {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email) { setError(t('auth.forgotPassword.error')); return; }
    setError('');
    setLoading(true);

    try {
      await api.post('/auth/forgot-password', { email });
    } catch (err) {
      if (!(err instanceof ApiError)) setError(t('auth.forgotPassword.error'));
    } finally {
      setLoading(false);
      setSent(true);
      track('password_reset_requested');
    }
  }

  return (
    <div className="min-h-screen bg-bg-base flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <Link href="/" className="inline-block">
            <span className="font-display font-bold text-2xl text-text-primary tracking-tight">
              Boost<span className="text-brand-500">x</span>AI
            </span>
          </Link>
          <p className="text-text-secondary text-sm mt-2">{t('auth.forgotPassword.subtitle')}</p>
        </div>

        {sent ? (
          <div className="bg-bg-elevated border border-border-strong rounded-2xl p-8 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-brand-500/10 flex items-center justify-center mx-auto">
              <svg className="w-6 h-6 text-brand-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </div>
            <h1 className="text-text-primary font-semibold text-lg">{t('auth.forgotPassword.sentTitle')}</h1>
            <p className="text-text-secondary text-sm leading-relaxed">
              {t('auth.forgotPassword.sentDescription', { email })}
            </p>
            <p className="text-text-tertiary text-xs">{t('auth.forgotPassword.sentSpam')}</p>
            <Link href="/login" className={cn(buttonVariants({ variant: 'secondary' }), 'w-full mt-2 justify-center')}>
              {t('auth.forgotPassword.backButton')}
            </Link>
          </div>
        ) : (
          <div className="bg-bg-elevated border border-border-strong rounded-2xl p-8 space-y-5">
            <div className="space-y-1">
              <h1 className="text-text-primary font-semibold">{t('auth.forgotPassword.title')}</h1>
              <p className="text-text-secondary text-sm">{t('auth.forgotPassword.description')}</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-medium text-text-secondary uppercase tracking-wider">
                  {t('auth.forgotPassword.email')}
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="aminata@djamo.com"
                  required
                  className="w-full bg-bg-subtle border border-border-strong rounded-lg px-4 py-2.5 text-text-primary text-sm placeholder:text-text-disabled focus:outline-none focus:border-brand-500/50 focus:ring-1 focus:ring-brand-500/30 transition-colors"
                />
              </div>

              {error && <p className="text-xs text-danger-400">{error}</p>}

              <Button variant="primary" className="w-full" disabled={loading}>
                {loading ? t('auth.forgotPassword.sending') : t('auth.forgotPassword.submit')}
              </Button>
            </form>
          </div>
        )}

        <p className="text-center text-sm text-text-tertiary mt-6">
          <Link href="/login" className="text-brand-400 hover:text-brand-300 font-medium transition-colors">
            {t('auth.forgotPassword.backToLogin')}
          </Link>
        </p>
      </div>
    </div>
  );
}
