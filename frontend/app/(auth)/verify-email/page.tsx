import { Suspense } from 'react';
import type { Metadata } from 'next';
import VerifyEmailContent from './verify-email-content';

export const metadata: Metadata = { title: 'Vérification email — BoostxAI' };

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<VerifySkeleton />}>
      <VerifyEmailContent />
    </Suspense>
  );
}

function VerifySkeleton() {
  return (
    <div className="min-h-screen bg-bg-base flex items-center justify-center px-4">
      <div className="w-full max-w-sm bg-bg-elevated border border-border-strong rounded-2xl p-8 text-center space-y-4 animate-pulse">
        <div className="w-12 h-12 rounded-full bg-brand-500/10 mx-auto" />
        <div className="h-4 bg-hover-overlay rounded w-1/2 mx-auto" />
        <div className="h-3 bg-hover-subtle rounded w-3/4 mx-auto" />
      </div>
    </div>
  );
}
