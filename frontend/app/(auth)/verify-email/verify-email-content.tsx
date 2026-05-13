'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { Button, buttonVariants } from '@/components/ui/button';
import { api, ApiError } from '@/lib/api';
import { track } from '@/lib/posthog';
import { cn } from '@/lib/utils';

type Status = 'verifying' | 'success' | 'error';

export default function VerifyEmailContent() {
  const { t } = useTranslation();
  const searchParams = useSearchParams();
  const token = searchParams.get('token') ?? '';
  const [status, setStatus] = useState<Status>('verifying');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!token) {
      setStatus('error');
      setErrorMsg(t('auth.verifyEmail.invalidLink'));
      return;
    }
    api.post('/auth/verify-email', { token })
      .then(() => {
        setStatus('success');
        track('email_verified');
      })
      .catch((err) => {
        setStatus('error');
        setErrorMsg(err instanceof ApiError ? err.message : t('auth.verifyEmail.invalidOrExpired'));
      });
  }, [token, t]);

  return (
    <div className="min-h-screen bg-bg-base flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <Link href="/" className="inline-block">
            <span className="font-display font-bold text-2xl text-text-primary tracking-tight">
              Boost<span className="text-brand-500">x</span>AI
            </span>
          </Link>
        </div>

        <div className="bg-bg-elevated border border-border-strong rounded-2xl p-8 text-center space-y-5">
          {status === 'verifying' && (
            <>
              <div className="w-12 h-12 rounded-full bg-brand-500/10 flex items-center justify-center mx-auto">
                <svg className="w-6 h-6 text-brand-400 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
              </div>
              <h1 className="text-text-primary font-semibold text-lg">{t('auth.verifyEmail.verifyingTitle')}</h1>
              <p className="text-text-secondary text-sm">{t('auth.verifyEmail.verifyingDesc')}</p>
            </>
          )}

          {status === 'success' && (
            <>
              <div className="w-12 h-12 rounded-full bg-emerald-500/10 flex items-center justify-center mx-auto">
                <svg className="w-6 h-6 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h1 className="text-text-primary font-semibold text-lg">{t('auth.verifyEmail.successTitle')}</h1>
              <p className="text-text-secondary text-sm leading-relaxed">{t('auth.verifyEmail.successDesc')}</p>
              <Link href="/dashboard" className={cn(buttonVariants({ variant: 'primary' }), 'w-full justify-center')}>
                {t('auth.verifyEmail.toDashboard')}
              </Link>
            </>
          )}

          {status === 'error' && (
            <>
              <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center mx-auto">
                <svg className="w-6 h-6 text-danger-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </div>
              <h1 className="text-text-primary font-semibold text-lg">{t('auth.verifyEmail.errorTitle')}</h1>
              <p className="text-text-secondary text-sm">{errorMsg}</p>
              <div className="space-y-3">
                <ResendButton />
                <Link href="/dashboard" className={cn(buttonVariants({ variant: 'ghost' }), 'w-full justify-center')}>
                  {t('auth.verifyEmail.continueToDashboard')}
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function ResendButton() {
  const { t } = useTranslation();
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleResend() {
    setLoading(true);
    try {
      await api.post('/auth/resend-verification');
      setSent(true);
    } catch {
      // Silent — user may not be authenticated at this point
    } finally {
      setLoading(false);
    }
  }

  if (sent) return <p className="text-xs text-emerald-400">{t('auth.verifyEmail.resendSent')}</p>;

  return (
    <Button variant="primary" className="w-full" onClick={handleResend} disabled={loading}>
      {loading ? t('auth.verifyEmail.sending') : t('auth.verifyEmail.resend')}
    </Button>
  );
}
