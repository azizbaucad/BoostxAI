'use client';

import { useState } from 'react';
import { BarChart3, TrendingUp, Users, Eye } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AnalyticsChart } from '@/components/ui/analytics-chart';
import { MetricCard } from '@/components/ui/metric-card';

export function AnalyticsSection() {
  const [activeTab, setActiveTab] = useState<'impressions' | 'reach' | 'followers'>('impressions');

  return (
    <section id="analytics" className="py-24 px-6 relative overflow-hidden bg-bg-base">
      {/* Background ambient glow */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[400px] bg-accent-500/[0.02] blur-[120px] rounded-full" />
      </div>

      <div className="relative max-w-7xl mx-auto">
        <div className="mb-12">
          <span className="text-[9px] font-black uppercase tracking-[0.3em] text-text-tertiary block mb-3">INSIGHTS</span>
          <h2 className="font-display font-bold text-4xl md:text-5xl text-text-primary tracking-tighter leading-tight max-w-2xl mb-4">
            Votre impact, <span className="text-brand-500 italic">mesuré en temps réel.</span>
          </h2>
          <p className="text-base text-text-secondary max-w-2xl leading-relaxed font-medium">
            BoostxAI analyse chaque interaction pour vous donner une vision claire de votre croissance.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <MetricCard
            label="Impressions totales"
            value={1240000}
            change={12.4}
            variant="positive"
            sparkline={[12, 18, 15, 22, 28, 24, 32]}
            className="glass-card !bg-bg-elevated !border-border-base !p-4 !shadow-sm"
          />
          <MetricCard
            label="Portée unique"
            value={842000}
            change={8.2}
            variant="positive"
            sparkline={[8, 12, 10, 15, 12, 18, 20]}
            className="glass-card !bg-bg-elevated !border-border-base !p-4 !shadow-sm"
          />
          <MetricCard
            label="Nouveaux Followers"
            value={2450}
            change={24.1}
            variant="positive"
            sparkline={[4, 6, 5, 9, 12, 8, 15]}
            className="glass-card !bg-bg-elevated !border-border-base !p-4 !shadow-sm"
          />
        </div>

        <div className="glass-card rounded-[24px] p-6 md:p-10 border border-border-base bg-bg-elevated shadow-md">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-brand-500/10 flex items-center justify-center border border-brand-500/20 shadow-sm">
                <BarChart3 className="w-5 h-5 text-brand-500" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-text-primary tracking-tight">Evolution</h3>
                <p className="text-[9px] text-text-tertiary font-black uppercase tracking-widest mt-0.5">7 jours</p>
              </div>
            </div>
            
            <div className="flex p-1 bg-bg-subtle rounded-xl border border-border-base self-start md:self-center backdrop-blur-xl">
              {(['impressions', 'reach', 'followers'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={cn(
                    "px-4 py-2 rounded-lg text-[9px] font-black uppercase tracking-[0.2em] transition-all",
                    activeTab === tab 
                      ? "bg-text-primary text-text-inverse shadow-lg" 
                      : "text-text-tertiary hover:text-text-primary"
                  )}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="h-[280px] w-full">
            <AnalyticsChart active={activeTab} />
          </div>
        </div>
      </div>
    </section>
  );
}
