'use client';

import { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { api, ApiError } from '@/lib/api';
import { track } from '@/lib/posthog';

const MIN_LENGTH = 8;

function PasswordStrength({ password }: { password: string }) {
  const { t } = useTranslation();
  const checks = [
    { label: t('auth.resetPassword.strength.chars'), ok: password.length >= MIN_LENGTH },
    { label: t('auth.resetPassword.strength.upper'), ok: /[A-Z]/.test(password) },
    { label: t('auth.resetPassword.strength.number'), ok: /\d/.test(password) },
  ];
  const score = checks.filter((c) => c.ok).length;
  const color = score === 3 ? 'bg-emerald-500' : score === 2 ? 'bg-amber-500' : 'bg-red-500';
  if (!password) return null;
  return (
    <div className="space-y-2 mt-1">
      <div className="flex gap-1">
        {[0, 1, 2].map((i) => (
          <div key={i} className={`h-1 flex-1 rounded-full ${i < score ? color : 'bg-border-base'} transition-colors`} />
        ))}
      </div>
      <div className="flex gap-3">
        {checks.map((c) => (
          <span key={c.label} className={`text-xs ${c.ok ? 'text-emerald-400' : 'text-text-disabled'}`}>
            {c.ok ? '✓' : '○'} {c.label}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function ResetPasswordForm() {
  const { t } = useTranslation();
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get('token') ?? '';

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!token) setError(t('auth.resetPassword.errors.invalidLink'));
  }, [token, t]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (password.length < MIN_LENGTH) { setError(t('auth.resetPassword.errors.tooShort')); return; }
    if (password !== confirm) { setError(t('auth.resetPassword.errors.mismatch')); return; }
    setLoading(true);
    try {
      await api.post('/auth/reset-password', { token, newPassword: password });
      setSuccess(true);
      track('password_reset_completed');
      setTimeout(() => router.push('/login'), 2000);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : t('auth.resetPassword.errors.invalidLink'));
    } finally {
      setLoading(false);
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
          <p className="text-text-secondary text-sm mt-2">{t('auth.resetPassword.subtitle')}</p>
        </div>

        {success ? (
          <div className="bg-bg-elevated border border-emerald-500/20 rounded-2xl p-8 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-emerald-500/10 flex items-center justify-center mx-auto">
              <svg className="w-6 h-6 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h1 className="text-text-primary font-semibold text-lg">{t('auth.resetPassword.successTitle')}</h1>
            <p className="text-text-secondary text-sm">{t('auth.resetPassword.successDesc')}</p>
          </div>
        ) : (
          <div className="bg-bg-elevated border border-border-strong rounded-2xl p-8 space-y-5">
            <div className="space-y-1">
              <h1 className="text-text-primary font-semibold">{t('auth.resetPassword.title')}</h1>
              <p className="text-text-secondary text-sm">{t('auth.resetPassword.description')}</p>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-medium text-text-secondary uppercase tracking-wider">
                  {t('auth.resetPassword.newPassword')}
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  disabled={!token}
                  className="input w-full bg-bg-subtle border border-border-strong rounded-lg px-4 py-2.5 text-text-primary text-sm placeholder:text-text-disabled focus:outline-none focus:border-brand-500/50 focus:ring-1 focus:ring-brand-500/30 transition-colors disabled:opacity-50"
                />
                <PasswordStrength password={password} />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium text-text-secondary uppercase tracking-wider">
                  {t('auth.resetPassword.confirm')}
                </label>
                <input
                  type="password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  placeholder="••••••••"
                  required
                  disabled={!token}
                  className="input w-full bg-bg-subtle border border-border-strong rounded-lg px-4 py-2.5 text-text-primary text-sm placeholder:text-text-disabled focus:outline-none focus:border-brand-500/50 focus:ring-1 focus:ring-brand-500/30 transition-colors disabled:opacity-50"
                />
              </div>
              {error && <p className="text-xs text-danger-400">{error}</p>}
              <Button variant="primary" className="w-full" disabled={loading || !token}>
                {loading ? t('auth.resetPassword.submitting') : t('auth.resetPassword.submit')}
              </Button>
            </form>
          </div>
        )}

        <p className="text-center text-sm text-text-tertiary mt-6">
          <Link href="/forgot-password" className="text-brand-400 hover:text-brand-300 font-medium transition-colors">
            {t('auth.resetPassword.requestNew')}
          </Link>
        </p>
      </div>
    </div>
  );
}
