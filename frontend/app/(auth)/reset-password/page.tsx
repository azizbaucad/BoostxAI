import { Suspense } from 'react';
import type { Metadata } from 'next';
import ResetPasswordForm from './reset-password-form';

export const metadata: Metadata = { title: 'Nouveau mot de passe — BoostxAI' };

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<ResetPasswordSkeleton />}>
      <ResetPasswordForm />
    </Suspense>
  );
}

function ResetPasswordSkeleton() {
  return (
    <div className="min-h-screen bg-bg-base flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <span className="font-display font-bold text-2xl text-text-primary tracking-tight">
            Boost<span className="text-brand-500">x</span>AI
          </span>
        </div>
        <div className="bg-bg-elevated border border-border-base rounded-2xl p-8 animate-pulse space-y-4">
          <div className="h-4 bg-hover-overlay rounded w-2/3" />
          <div className="h-10 bg-hover-overlay rounded" />
          <div className="h-10 bg-hover-overlay rounded" />
          <div className="h-10 bg-brand-500/20 rounded" />
        </div>
      </div>
    </div>
  );
}
