'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Edit3, Lightbulb } from 'lucide-react';
import { api, ApiError } from '@/lib/api';
import { track } from '@/lib/posthog';
import { useAuthStore } from '@/store/auth';
import { Input } from '@/components/ui/input';

export default function SignupPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const { setUserName, setBrandName: storeSetBrand } = useAuthStore();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [brandName, setBrandName] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const data = await api.post<{ accessToken: string; userId: string }>(
        '/auth/register',
        {
          email,
          password,
          name: `${firstName} ${lastName}`.trim() || undefined,
          organizationName: brandName || undefined,
        },
      );
      localStorage.setItem('accessToken', data.accessToken);
      const fullName = `${firstName} ${lastName}`.trim() || email.split('@')[0];
      setUserName(fullName);
      if (brandName) storeSetBrand(brandName);
      track('user_signed_up');
      router.push('/onboarding');
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        setError(t('auth.signup.errors.duplicate'));
      } else if (err instanceof ApiError && err.status === 400) {
        setError(t('auth.signup.errors.weakPassword'));
      } else {
        setError(t('auth.signup.errors.generic'));
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-bg-base flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-block">
            <span className="font-display font-bold text-2xl text-text-primary tracking-tight">
              Boost<span className="text-brand-500">x</span>AI
            </span>
          </Link>
          <h1 className="text-xl font-display font-bold text-text-primary mt-3 mb-2">
            Create your account
          </h1>
          <div className="flex items-center justify-center gap-2">
            <Badge variant="brand">
              <Lightbulb className="h-3 w-3" />
              {t('auth.signup.badge')}
            </Badge>
          </div>
        </div>

        {/* Card */}
        <form onSubmit={handleSubmit} className="bg-bg-elevated border border-border-strong rounded-2xl p-8 space-y-5">
          <div className="grid grid-cols-2 gap-3">
            <Input
              label={t('auth.signup.firstName')}
              type="text"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              placeholder="Aminata"
              required
              autoComplete="given-name"
              error={error ? " " : undefined}
            />
            <Input
              label={t('auth.signup.lastName')}
              type="text"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              placeholder="Diallo"
              required
              autoComplete="family-name"
              error={error ? " " : undefined}
            />
          </div>

          <Input
            label={t('auth.signup.email')}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="aminata@djamo.com"
            required
            autoComplete="email"
            error={error ? " " : undefined}
          />

          <Input
            label={t('auth.signup.brandName')}
            type="text"
            value={brandName}
            onChange={(e) => setBrandName(e.target.value)}
            placeholder="Djamo"
            error={error ? " " : undefined}
          />

          <Input
            label={t('auth.signup.password')}
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={t('auth.signup.passwordPlaceholder')}
            required
            autoComplete="new-password"
            error={error}
          />

          <Button type="submit" variant="primary" className="w-full h-11 gap-2" disabled={loading}>
            <Edit3 className="h-4 w-4" />
            {loading ? t('auth.signup.submitting') : t('auth.signup.submit')}
          </Button>

          <p className="text-xs text-text-tertiary text-center leading-relaxed">
            {t('auth.signup.terms')}{' '}
            <Link href="/terms" className="text-brand-400 hover:underline">
              {t('auth.signup.termsLink')}
            </Link>{' '}
            {t('auth.signup.and')}{' '}
            <Link href="/privacy" className="text-brand-400 hover:underline">
              {t('auth.signup.privacyLink')}
            </Link>
            .
          </p>
        </form>

        <p className="text-center text-sm text-text-tertiary mt-6">
          {t('auth.signup.hasAccount')}{' '}
          <Link href="/login" className="text-brand-400 hover:text-brand-300 font-medium transition-colors">
            {t('auth.signup.loginLink')}
          </Link>
        </p>
      </div>
    </div>
  );
}
