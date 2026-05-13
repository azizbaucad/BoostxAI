'use client';

import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, Coins, CreditCard, ExternalLink, RefreshCw } from 'lucide-react';
import { api } from '@/lib/api';

type PlanId = 'FREE' | 'STARTER' | 'PRO' | 'ENTERPRISE';

interface SubscriptionData {
  plan: PlanId;
  status: string;
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean;
}

interface CreditsData {
  balance: number;
  used: number;
}

const PLAN_LABELS: Record<PlanId, string> = {
  FREE: 'Gratuit',
  STARTER: 'Starter — 29$/mois',
  PRO: 'Pro — 89$/mois',
  ENTERPRISE: 'Entreprise — sur-mesure',
};

const PLAN_FEATURES: Record<Exclude<PlanId, 'FREE'>, string[]> = {
  STARTER: [
    '100 posts/month',
    '500 AI credits',
    '3 brands',
    'Brand Voice & Analytics',
    'Scheduler',
  ],
  PRO: [
    '500 posts/month',
    '2,000 AI credits',
    '10 brands · 10 members',
    'Approval workflow',
    'API Access · Priority support',
  ],
  ENTERPRISE: [
    'Unlimited posts',
    '10,000 AI credits',
    'Unlimited brands & members',
    'Guaranteed SLA · Custom models',
    'Dedicated support',
  ],
};

function SkeletonBlock({ className }: { className?: string }) {
  return <div className={`animate-pulse rounded bg-bg-subtle ${className ?? ''}`} />;
}

export function BillingContent() {
  const [subscription, setSubscription] = useState<SubscriptionData | null>(null);
  const [credits, setCredits] = useState<CreditsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [checkoutPlan, setCheckoutPlan] = useState<string | null>(null);
  const [portalLoading, setPortalLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [sub, cred] = await Promise.allSettled([
        api.get<SubscriptionData>('/billing/subscription'),
        api.get<CreditsData>('/billing/credits'),
      ]);
      if (sub.status === 'fulfilled') setSubscription(sub.value);
      if (cred.status === 'fulfilled') setCredits(cred.value);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('success') === '1') setSuccess(true);
    fetchData();
  }, [fetchData]);

  async function handleCheckout(planId: string) {
    setCheckoutPlan(planId);
    try {
      const { url } = await api.post<{ url: string }>('/billing/checkout', { plan: planId });
      window.location.href = url;
    } catch {
      // silently fail — user stays on page
    } finally {
      setCheckoutPlan(null);
    }
  }

  async function handlePortal() {
    setPortalLoading(true);
    try {
      const { url } = await api.post<{ url: string }>('/billing/portal', {});
      window.open(url, '_blank');
    } catch {
      // silently fail
    } finally {
      setPortalLoading(false);
    }
  }

  const currentPlan = (subscription?.plan ?? 'FREE') as PlanId;
  const totalCredits = credits ? credits.balance + credits.used : 0;
  const creditPct = totalCredits > 0 ? Math.round(((credits?.used ?? 0) / totalCredits) * 100) : 0;
  const isLowCredits = (credits?.balance ?? 0) < 50;

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-2xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl md:text-2xl font-display font-bold text-text-primary flex items-center gap-2">
            <CreditCard className="h-6 w-6 text-brand-400" />
            Abonnement
          </h1>
          <p className="text-text-secondary text-sm mt-1">Gérez votre abonnement et la facturation.</p>
        </div>
        <Button variant="ghost" size="sm" onClick={fetchData} disabled={loading}>
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
        </Button>
      </div>

      {success && (
        <div className="rounded-xl bg-success-500/10 border border-success-500/30 p-4 text-success-400 text-sm">
          Abonnement activé ! Vos crédits ont été rechargés.
        </div>
      )}

      {/* Current plan */}
      <Card variant="metric" padding="md">
        <CardHeader>
          <CardTitle className="text-base font-semibold text-text-primary">Plan actuel</CardTitle>
          {loading ? (
            <SkeletonBlock className="h-5 w-16" />
          ) : (
            <Badge variant={subscription?.status === 'ACTIVE' ? 'brand' : 'default'}>
              {subscription?.status ?? 'FREE'}
            </Badge>
          )}
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3">
              <SkeletonBlock className="h-8 w-48" />
              <SkeletonBlock className="h-4 w-40" />
              <div className="space-y-2 pt-2">
                {[1, 2, 3].map((i) => <SkeletonBlock key={i} className="h-4 w-full" />)}
              </div>
            </div>
          ) : (
            <>
              <p className="text-2xl font-display font-bold text-text-primary mb-1">
                {PLAN_LABELS[currentPlan]}
              </p>
              {subscription?.currentPeriodEnd && (
                <p className="text-xs text-text-tertiary mb-4">
                  {subscription.cancelAtPeriodEnd ? 'Annule le' : 'Renouvellement le'}{' '}
                  {new Date(subscription.currentPeriodEnd).toLocaleDateString('fr-FR', { dateStyle: 'medium' })}
                </p>
              )}

              {currentPlan !== 'FREE' && PLAN_FEATURES[currentPlan as Exclude<PlanId, 'FREE'>] && (
                <div className="space-y-2 mb-4">
                  {PLAN_FEATURES[currentPlan as Exclude<PlanId, 'FREE'>].map((f) => (
                    <div key={f} className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-success-400 shrink-0" />
                      <span className="text-sm text-text-secondary">{f}</span>
                    </div>
                  ))}
                </div>
              )}

              {subscription && (
                <div className="pt-4 border-t border-border-strong flex justify-end">
                  <Button variant="secondary" size="sm" onClick={handlePortal} disabled={portalLoading}>
                    <ExternalLink className="h-3.5 w-3.5 mr-1.5" />
                    {portalLoading ? 'Ouverture…' : 'Gérer l\'abonnement'}
                  </Button>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* Credits */}
      <Card variant="default" padding="md">
        <CardHeader>
          <CardTitle className="text-base font-semibold text-text-primary flex items-center gap-2">
            <Coins className={`h-4 w-4 ${isLowCredits && !loading ? 'text-error-400' : 'text-brand-400'}`} />
            AI Credits
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3">
              <div className="flex justify-between">
                <SkeletonBlock className="h-4 w-32" />
                <SkeletonBlock className="h-4 w-24" />
              </div>
              <SkeletonBlock className="h-2 w-full rounded-full" />
              <SkeletonBlock className="h-3 w-40" />
            </div>
          ) : credits ? (
            <>
              <div className="flex items-center justify-between mb-3">
                <span className="text-text-secondary text-sm">Utilisé ce cycle</span>
                <span className="font-mono text-sm text-text-primary">
                  {credits.used.toLocaleString()} / {totalCredits.toLocaleString()}
                </span>
              </div>
              <div className="h-2 rounded-full bg-bg-subtle overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${isLowCredits ? 'bg-error-500' : 'bg-brand-500'}`}
                  style={{ width: `${creditPct}%` }}
                />
              </div>
              <p className={`text-xs mt-2 ${isLowCredits ? 'text-error-400' : 'text-text-tertiary'}`}>
                {credits.balance.toLocaleString()} crédits restants
                {isLowCredits && ' · Passez à un plan supérieur pour continuer'}
              </p>
            </>
          ) : (
            <p className="text-sm text-text-tertiary">No credits data available.</p>
          )}
        </CardContent>
      </Card>

      {/* Upgrade plans */}
      {!loading && (currentPlan === 'FREE' || currentPlan === 'STARTER') ? (
        <Card variant="default" padding="md">
          <CardHeader>
            <CardTitle className="text-base font-semibold text-text-primary">Passer à un plan supérieur</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {(['STARTER', 'PRO', 'ENTERPRISE'] as const).map((plan) => {
                if (plan === currentPlan) return null;
                const isLoading = checkoutPlan === plan;
                return (
                  <div key={plan} className="flex items-center justify-between p-3 rounded-lg bg-bg-subtle border border-border-strong">
                    <div>
                      <p className="text-sm font-semibold text-text-primary">
                        {plan === 'STARTER' ? 'Starter — 29$/mois' : plan === 'PRO' ? 'Pro — 89$/mois' : 'Entreprise — sur-mesure'}
                      </p>
                      <p className="text-xs text-text-tertiary">
                        {plan === 'STARTER' ? '500 crédits · 100 posts' : plan === 'PRO' ? '2,000 crédits · 500 posts' : '10,000 crédits · Illimité'}
                      </p>
                    </div>
                    <Button
                      variant={plan === 'PRO' ? 'primary' : 'secondary'}
                      size="sm"
                      onClick={() => handleCheckout(plan)}
                      disabled={isLoading || !!checkoutPlan}
                    >
                      {isLoading ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : 'Select'}
                    </Button>
                  </div>
                );
              })}
            </div>
            <p className="text-xs text-text-tertiary mt-3 text-center">
              14-day free trial · Secure payment via Stripe
            </p>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
