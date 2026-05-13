'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { api, ApiError } from '@/lib/api';
import { track } from '@/lib/posthog';
import { toast } from '@/store/toast';
import { useAuthStore, parseJwtPayload } from '@/store/auth';
import { Input } from '@/components/ui/input';

export default function LoginPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const { setUserName } = useAuthStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const data = await api.post<{ accessToken: string; userId: string }>(
        '/auth/login',
        { email, password },
      );
      localStorage.setItem('accessToken', data.accessToken);
      const payload = parseJwtPayload(data.accessToken);
      const name = (payload?.name as string) || (payload?.email as string)?.split('@')[0] || email.split('@')[0];
      setUserName(name);
      track('user_logged_in');
      router.push('/dashboard');
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setError(t('auth.login.errors.invalid'));
      } else {
        setError(t('auth.login.errors.generic'));
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-bg-base flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-block">
            <span className="font-display font-bold text-2xl text-text-primary tracking-tight">
              Boost<span className="text-brand-500">x</span>AI
            </span>
          </Link>
          <h1 className="text-xl font-display font-bold text-text-primary mt-3">
            {t('auth.login.subtitle')}
          </h1>
        </div>

        {/* Form Container */}
        <form onSubmit={handleSubmit} className="bg-bg-elevated border border-border-strong rounded-2xl p-8 space-y-5">
          <Input
            label={t('auth.login.email')}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="aminata@djamo.com"
            required
            autoComplete="email"
            error={error ? " " : undefined} // Trigger shake without double message if we show it below, or just pass error
          />

          <div className="space-y-1.5">
            <div className="flex items-center justify-between px-1">
              <label className="text-[13px] font-medium text-text-secondary">
                {t('auth.login.password')}
              </label>
              <Link href="/forgot-password" shaking-text-id="forgot-pwd" className="text-xs text-brand-400 hover:text-brand-300 transition-colors">
                {t('auth.login.forgot')}
              </Link>
            </div>
            <Input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              autoComplete="current-password"
              error={error}
            />
          </div>

          <Button type="submit" variant="primary" className="w-full h-11" disabled={loading}>
            {loading ? t('auth.login.submitting') : t('auth.login.submit')}
          </Button>

          <div className="relative py-2">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border-strong" />
            </div>
            <div className="relative text-center">
              <span className="bg-bg-elevated px-3 text-xs text-text-disabled">{t('auth.login.or')}</span>
            </div>
          </div>

          <Button
            type="button"
            variant="secondary"
            className="w-full h-11 gap-2"
            onClick={() => toast({ variant: 'ai', title: 'Coming soon', description: 'Google sign-in will be available soon.' })}
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            {t('auth.login.google')}
          </Button>
        </form>

        <p className="text-center text-sm text-text-tertiary mt-6">
          {t('auth.login.noAccount')}{' '}
          <Link href="/signup" className="text-brand-400 hover:text-brand-300 font-medium transition-colors">
            {t('auth.login.signupLink')}
          </Link>
        </p>
      </div>
    </div>
  );
}
