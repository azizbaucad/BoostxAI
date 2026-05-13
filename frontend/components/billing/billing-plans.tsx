'use client';

import { useState } from 'react';
import { CheckIcon } from 'lucide-react';

interface Plan {
  id: 'STARTER' | 'PRO' | 'ENTERPRISE';
  name: string;
  price: number;
  credits: number;
  contentLimit: number;
  features: string[];
  highlighted?: boolean;
}

const PLANS: Plan[] = [
  {
    id: 'STARTER',
    name: 'Starter',
    price: 29,
    credits: 500,
    contentLimit: 100,
    features: [
      'AI generation (100 posts/month)',
      '500 AI credits',
      '3 brands',
      'Brand Voice',
      'Scheduler',
      'Basic analytics',
    ],
  },
  {
    id: 'PRO',
    name: 'Pro',
    price: 89,
    credits: 2000,
    contentLimit: 500,
    highlighted: true,
    features: [
      'AI generation (500 posts/month)',
      '2,000 AI credits',
      '10 brands',
      'Approval workflow',
      'Advanced analytics',
      'API access',
      'Priority support',
    ],
  },
  {
    id: 'ENTERPRISE',
    name: 'Enterprise',
    price: 299,
    credits: 10000,
    contentLimit: 9999,
    features: [
      'Unlimited posts',
      '10,000 AI credits',
      'Unlimited brands',
      'Guaranteed SLA',
      'Custom models',
      'Dedicated support',
      'Priority API access',
    ],
  },
];

interface BillingPlansProps {
  currentPlan?: string;
  onSelectPlan?: (planId: string) => void;
  isLoading?: boolean;
}

export function BillingPlans({ currentPlan, onSelectPlan, isLoading }: BillingPlansProps) {
  const [selected, setSelected] = useState<string | null>(null);

  function handleSelect(planId: string) {
    if (planId === currentPlan) return;
    setSelected(planId);
    onSelectPlan?.(planId);
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {PLANS.map((plan) => {
        const isCurrent = plan.id === currentPlan;
        const isSelected = selected === plan.id;

        return (
          <div
            key={plan.id}
            className={[
              'relative rounded-2xl border p-6 flex flex-col gap-4 transition-all',
              'bg-bg-elevated border-border-base',
              plan.highlighted && 'border-brand-500/40 bg-brand-500/5',
              isCurrent && 'ring-2 ring-green-500/30',
            ]
              .filter(Boolean)
              .join(' ')}
          >
            {plan.highlighted && (
              <span className="absolute -top-3 left-1/2 -translate-x-1/2 text-xs bg-brand-600 text-white px-3 py-1 rounded-full font-semibold border border-brand-500/20">
                Recommended
              </span>
            )}

            <div>
              <h3 className="text-lg font-bold text-text-primary">{plan.name}</h3>
              <p className="text-3xl font-extrabold text-text-primary mt-1">
                ${plan.price}
                <span className="text-sm font-normal text-text-tertiary">/month</span>
              </p>
              <p className="text-sm text-text-tertiary mt-1">
                {plan.credits.toLocaleString()} AI credits ·{' '}
                {plan.contentLimit === 9999 ? '∞' : plan.contentLimit} posts
              </p>
            </div>

            <ul className="flex-1 space-y-2">
              {plan.features.map((feature) => (
                <li key={feature} className="flex items-center gap-2 text-sm text-text-secondary">
                  <CheckIcon className="w-4 h-4 text-brand-600 shrink-0" />
                  {feature}
                </li>
              ))}
            </ul>

            <button
              onClick={() => handleSelect(plan.id)}
              disabled={isCurrent || isLoading}
              className={[
                'w-full py-2.5 rounded-xl text-sm font-semibold transition-all',
                'focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40 focus-visible:ring-offset-2 focus-visible:ring-offset-bg-elevated',
                isCurrent
                  ? 'bg-green-500/15 text-green-600 dark:text-green-400 cursor-default'
                  : plan.highlighted
                    ? 'bg-brand-600 hover:bg-brand-500 text-white'
                    : 'bg-bg-subtle hover:bg-hover-overlay text-text-primary border border-border-base',
                isLoading && 'opacity-50 cursor-wait',
              ]
                .filter(Boolean)
                .join(' ')}
            >
              {isCurrent ? 'Current plan' : isLoading && isSelected ? 'Redirecting…' : 'Choose this plan'}
            </button>
          </div>
        );
      })}
    </div>
  );
}
