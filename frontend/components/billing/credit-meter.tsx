'use client';

interface CreditMeterProps {
  balance: number;
  used: number;
  plan: string;
}

export function CreditMeter({ balance, used, plan }: CreditMeterProps) {
  const total = balance + used;
  const pct = total > 0 ? Math.round((used / total) * 100) : 0;
  const isLow = balance < 50;

  return (
    <div className="rounded-xl border border-border-base bg-bg-elevated p-5 space-y-3 shadow-sm">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-text-secondary">AI Credits</span>
        <span
          className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
            isLow
              ? 'bg-red-500/20 text-red-500'
              : 'bg-violet-500/15 text-violet-600 dark:text-violet-300'
          }`}
        >
          {isLow ? 'Low' : plan}
        </span>
      </div>

      <div className="space-y-1">
        <div className="flex justify-between text-sm">
          <span className="text-text-primary font-bold">{balance.toLocaleString()} remaining</span>
          <span className="text-text-tertiary">{used.toLocaleString()} used</span>
        </div>
        <div className="h-2 bg-bg-muted rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all ${isLow ? 'bg-red-500' : 'bg-violet-500'}`}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {isLow && (
        <p className="text-xs text-red-500">
          Low credits — upgrade your plan to keep generating content.
        </p>
      )}
    </div>
  );
}
