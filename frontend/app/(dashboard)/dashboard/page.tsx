'use client';

import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'next/navigation';
import { MetricCard } from "@/components/ui/metric-card";
import { ViralScoreMeter } from "@/components/ui/viral-score-meter";
import { AnalyticsChart } from "@/components/ui/analytics-chart";
import { DashboardHeader, AIInsightButton } from "@/components/ui/dashboard-header";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Clock, MessageCircleQuestion, PenLine, TrendingUp } from "lucide-react";

const TOP_POSTS = [
  {
    text: "Your money, your rules. Take control of your finances like never before. 🚀",
    impressions: 48_200,
    score: 92,
  },
  {
    text: "Fintech in Africa 🚀 — why the continent will redefine global banking.",
    impressions: 31_700,
    score: 84,
  },
  {
    text: "How we are revolutionising financial management across Africa.",
    impressions: 28_100,
    score: 79,
  },
];

const ACTIVITY = [
  { type: "published", text: "Your money, your rules…", score: 78, time: "6:30pm" },
  { type: "generating", text: "New product feature…", time: "In progress" },
  { type: "scheduled", text: "This week in fintech…", time: "8:00pm" },
  { type: "trend", text: "#FintechAfrica trending", time: "Now" },
];

type Insight = {
  icon: React.ElementType;
  text: string;
  action?: boolean;
};

const INSIGHTS_FR: Insight[] = [
  { icon: MessageCircleQuestion, text: "Vos posts avec une question reçoivent 3× plus d'engagement." },
  { icon: Clock, text: "Meilleures heures : 8h, 13h, 18h30" },
  { icon: TrendingUp, text: "#AfricanStartup en tendance", action: true },
];

const INSIGHTS_EN: Insight[] = [
  { icon: MessageCircleQuestion, text: "Posts with a question get 3× more engagement." },
  { icon: Clock, text: "Best times: 8am, 1pm, 6:30pm" },
  { icon: TrendingUp, text: "#AfricanStartup trending", action: true },
];

export default function DashboardPage() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language?.split('-')[0] || 'fr';
  const router = useRouter();
  const [activeChart, setActiveChart] = useState<"impressions" | "reach" | "followers">("impressions");

  const metrics = [
    {
      label: t('dashboard.metrics.impressions'),
      value: 2_400_000,
      change: 18.3,
      changeLabel: t('dashboard.vsWeek'),
      sparkline: [1.2, 1.5, 1.3, 1.8, 2.0, 1.9, 2.4],
    },
    {
      label: t('dashboard.metrics.engagement'),
      value: "4.7",
      suffix: "%",
      change: 2.1,
      changeLabel: t('dashboard.pts'),
      sparkline: [3.1, 3.4, 3.8, 4.0, 4.2, 4.5, 4.7],
    },
    {
      label: t('dashboard.metrics.followers'),
      value: 1_247,
      change: 12.4,
      changeLabel: t('dashboard.vsWeek'),
      sparkline: [800, 920, 1050, 980, 1100, 1200, 1247],
    },
  ];

  const insights = lang === 'en' ? INSIGHTS_EN : INSIGHTS_FR;

  return (
    <div className="p-4 md:p-6 space-y-6">
      <DashboardHeader />

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((m, i) => (
          <MetricCard key={m.label} {...m} index={i} />
        ))}
        <div className="bg-bg-elevated border border-border-strong rounded-xl p-5 border-l-[3px] border-l-brand-500 card-metric-gradient">
          <p className="text-xs font-medium text-text-secondary uppercase tracking-wider mb-3">
            {t('dashboard.viralScore')}
          </p>
          <ViralScoreMeter score={78} size="sm" />
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Performance Chart */}
        <Card className="lg:col-span-2" variant="default">
          <CardHeader>
            <CardTitle className="text-text-primary text-base font-semibold flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-brand-400" />
              {t('dashboard.performance')}
            </CardTitle>
            <div className="flex gap-1">
              {[
                { key: 'impressions' as const, label: t('analytics.metrics.impressions') },
                { key: 'reach' as const, label: 'Reach' },
                { key: 'followers' as const, label: t('analytics.metrics.followers') }
              ].map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveChart(tab.key)}
                  className={`cursor-pointer text-xs px-2 py-1 rounded transition-colors ${
                    activeChart === tab.key
                      ? "text-brand-500 font-medium bg-brand-500/10"
                      : "text-text-secondary hover:text-text-primary hover:bg-hover-overlay"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </CardHeader>
          <CardContent>
            <AnalyticsChart active={activeChart} />
          </CardContent>
        </Card>

        {/* Activity Feed */}
        <Card variant="default">
          <CardHeader>
            <CardTitle className="text-text-primary text-base font-semibold">
              {t('dashboard.activity')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {ACTIVITY.length === 0 ? (
              <div className="text-center py-8 text-text-tertiary">
                <p className="text-lg font-medium">Aucune activité récente.</p>
                <p className="text-sm mt-2">Créez votre premier post pour voir l'activité ici.</p>
                <div className="mt-4">
                  <Button variant="primary" size="sm" className="cursor-pointer" onClick={() => router.push('/dashboard/content')}>Créer du contenu</Button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {ACTIVITY.map((item, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <div className="mt-0.5">
                      {item.type === "published" && <CheckCircle2 className="h-4 w-4 text-success-400" />}
                      {item.type === "generating" && (
                        <div className="h-4 w-4 rounded-full border-2 border-brand-500 border-t-transparent animate-spin" />
                      )}
                      {item.type === "scheduled" && <Clock className="h-4 w-4 text-status-scheduled" />}
                      {item.type === "trend" && <TrendingUp className="h-4 w-4 text-accent-400" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-text-primary truncate">{item.text}</p>
                      <p className="text-xs text-text-tertiary">{item.time}</p>
                    </div>
                    {item.score && (
                      <span className="text-xs font-mono text-brand-400 shrink-0">{item.score}</span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Bottom Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Posts */}
        <Card variant="default">
          <CardHeader>
            <CardTitle className="text-text-primary text-base font-semibold">
              {t('dashboard.topPosts.title')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {TOP_POSTS.map((post, i) => (
                <div key={i} className="cursor-pointer flex items-start gap-3 p-3 rounded-lg hover:bg-hover-micro transition-colors">
                  <span className="text-xs font-mono text-text-disabled w-4 shrink-0 mt-0.5">{i + 1}.</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-text-primary line-clamp-2">{post.text}</p>
                    <p className="text-xs text-text-tertiary mt-1">
                      {(post.impressions / 1000).toFixed(1)}{t('dashboard.topPosts.kImpressions')}
                    </p>
                  </div>
                  <Badge 
                    variant={post.score >= 90 ? 'success' : post.score >= 75 ? 'brand' : 'warning'} 
                    className="shrink-0 font-mono"
                  >
                    {post.score}
                  </Badge>
                </div>
              ))}
              <Button variant="ghost" size="sm" className="cursor-pointer w-full mt-2">
                {t('dashboard.topPosts.seeAll')}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* AI Insights */}
        <Card variant="ai">
          <CardHeader>
            <CardTitle className="text-text-primary text-base font-semibold flex items-center gap-2">
              <PenLine className="h-4 w-4 text-accent-400" />
              {t('dashboard.insights')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {insights.map((insight, i) => (
                <div key={i} className="p-3 rounded-lg bg-hover-micro border border-border-strong">
                  <div className="flex items-start gap-3">
                    <insight.icon className="h-4 w-4 text-text-tertiary mt-0.5 shrink-0" />
                    <div className="flex-1">
                      {insight.action ? (
                        <div>
                          <p className="text-sm text-text-primary">{insight.text}</p>
                          <AIInsightButton label={lang === 'en' ? 'Create a post →' : 'Créer un post →'} />
                        </div>
                      ) : (
                        <p className="text-sm text-text-primary">{insight.text}</p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
