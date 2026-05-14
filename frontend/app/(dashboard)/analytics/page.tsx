"use client";

import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { MetricCard, MetricCardSkeleton } from "@/components/ui/metric-card";
import { AnalyticsChart } from "@/components/ui/analytics-chart";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowRight, BarChart3, Clock, Download, FlaskConical, MessageCircleQuestion, PenLine, TrendingUp } from "lucide-react";
import { useBrandStore } from "@/store/brand";
import { toast } from "@/store/toast";

const TOP_POSTS = [
  { rank: 1, text: "Votre argent, vos règles…", impressions: 48_200, engagement: "7.3%", score: 92, type: "Post" },
  { rank: 2, text: "Fintech en Afrique 🚀...", impressions: 31_700, engagement: "5.1%", score: 84, type: "Thread" },
  { rank: 3, text: "Comment notre app révolutionne...", impressions: 28_100, engagement: "4.8%", score: 79, type: "Post" },
  { rank: 4, text: "3 conseils pour gérer son budget...", impressions: 19_400, engagement: "6.2%", score: 71, type: "Thread" },
  { rank: 5, text: "La fintech africaine en 2026...", impressions: 14_800, engagement: "3.9%", score: 65, type: "Carrousel" },
];

type Insight = {
  icon: React.ElementType;
  text: string;
  action: string | null;
};

const INSIGHTS_FR: Insight[] = [
  { icon: MessageCircleQuestion, text: "Vos threads performent 2.8× mieux que vos posts simples. Recommandation : augmenter la fréquence des threads.", action: null },
  { icon: Clock, text: "Votre audience est la plus active entre 8h-9h et 18h-19h. Prochain post recommandé : jeudi 14 mai à 18h30.", action: null },
  { icon: TrendingUp, text: "#FintechAfrica en forte croissance (+340% cette semaine).", action: "Créer un post →" },
];

const INSIGHTS_EN: Insight[] = [
  { icon: MessageCircleQuestion, text: "Your threads perform 2.8× better than simple posts. Recommendation: increase thread frequency.", action: null },
  { icon: Clock, text: "Your audience is most active between 8-9am and 6-7pm. Next recommended post: Thursday May 14 at 6:30pm.", action: null },
  { icon: TrendingUp, text: "#FintechAfrica growing fast (+340% this week).", action: "Create a post →" },
];

type ChartKey = "impressions" | "reach" | "followers";

export default function AnalyticsPage() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language?.split('-')[0] || 'en';
  const { activeBrand } = useBrandStore();
  const [activePeriod, setActivePeriod] = useState("7d");
  const [activeChart, setActiveChart] = useState<ChartKey>("impressions");
  const [isDemo, setIsDemo] = useState(true);
  const [realMetrics, setRealMetrics] = useState<any>(null);
  const [topContent, setTopContent] = useState<any[]>([]);

  useEffect(() => {
    if (!activeBrand?.id) return;
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || '';
    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
    if (!token) return;

    const days = activePeriod === '7d' ? 7 : activePeriod === '30d' ? 30 : 90;

    // dashboard metrics
    fetch(`${apiUrl}/brands/${activeBrand.id}/analytics/dashboard?days=${days}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data && data.totals) {
          setIsDemo(false);
          setRealMetrics(data);
        }
      })
      .catch(() => {});

    // top content
    fetch(`${apiUrl}/brands/${activeBrand.id}/analytics/top-content`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (Array.isArray(data)) setTopContent(data);
      })
      .catch(() => {});
  }, [activePeriod, activeBrand?.id]);

  const PERIODS = [
    { key: "7d", label: t("analytics.periods.7d") },
    { key: "30d", label: t("analytics.periods.30d") },
    { key: "90d", label: t("analytics.periods.90d") },
    { key: "custom", label: t("analytics.periods.custom") },
  ];

  const CHART_TABS: { label: string; key: ChartKey }[] = [
    { label: t("analytics.metrics.impressions"), key: "impressions" },
    { label: "Reach", key: "reach" },
    { label: t("analytics.metrics.followers"), key: "followers" },
  ];

  const METRICS = [
    { label: t("analytics.metrics.impressions"), value: 2_400_000, change: 18.3, changeLabel: t("analytics.vsWeek"), sparkline: [1.2, 1.5, 1.3, 1.8, 2.0, 1.9, 2.4] },
    { label: t("analytics.metrics.reach"), value: 1_800_000, change: 14.2, changeLabel: t("analytics.vsWeek"), sparkline: [1.0, 1.2, 1.1, 1.4, 1.6, 1.7, 1.8] },
    { label: t("analytics.metrics.engagement"), value: "4.7", suffix: "%", change: 2.1, changeLabel: "pts", sparkline: [3.1, 3.4, 3.8, 4.0, 4.2, 4.5, 4.7] },
    { label: t("analytics.metrics.followers"), value: 1_247, change: 12.4, changeLabel: t("analytics.vsWeek"), sparkline: [800, 920, 1050, 980, 1100, 1200, 1247] },
  ];

  const insights = lang === 'en' ? INSIGHTS_EN : INSIGHTS_FR;

  return (
    <div className="p-4 md:p-6 space-y-6">
      {/* Demo data banner */}
      {isDemo && (
        <div className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-warning-500/10 border border-warning-500/30 text-warning-400 text-sm">
          <FlaskConical className="h-4 w-4 shrink-0" />
          <span>{lang === 'en' ? 'Demo data — connect your X account to see real analytics.' : 'Données de démonstration — connectez votre compte X pour voir vos vraies statistiques.'}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl md:text-2xl font-display font-bold text-text-primary flex items-center gap-2">
            <BarChart3 className="h-6 w-6 text-brand-400" />
            {t("analytics.title")}
          </h1>
          <p className="text-text-secondary text-sm mt-1">{activeBrand?.name ?? 'My Brand'} · {lang === 'en' ? 'Week of May 5–11, 2026' : 'Semaine du 5 au 11 mai 2026'}</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex bg-bg-subtle border border-border-strong rounded-lg p-1 gap-1">
            {PERIODS.map((p) => (
              <button
                key={p.key}
                onClick={() => {
                  if (p.key === 'custom') {
                    toast({ variant: 'info', title: 'Coming soon', description: 'Custom date ranges will be available soon.' });
                  } else {
                    setActivePeriod(p.key);
                  }
                }}
                className={`text-xs px-2.5 py-1 rounded transition-colors ${
                  p.key === activePeriod
                    ? "bg-brand-500 text-text-inverse font-semibold"
                    : "text-text-secondary hover:text-text-primary"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
          <Button variant="secondary" size="sm" className="gap-1.5">
            <Download className="h-3.5 w-3.5" />
            {t("analytics.export")}
          </Button>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {METRICS.map((m, i) => {
          const value = realMetrics ? 
            (m.label.toLowerCase().includes('followers') ? realMetrics.followerCount : 
             m.label.toLowerCase().includes('engagement') ? (realMetrics.engagementRate * 100).toFixed(1) :
             realMetrics.totals[m.label.toLowerCase()] || m.value)
            : m.value;
          
          return <MetricCard key={m.label} {...m} value={value} index={i} />;
        })}
      </div>

      {/* Chart */}
      <Card variant="default" padding="md">
        <CardHeader>
          <CardTitle className="text-base font-semibold text-text-primary">
            {t("analytics.performance")}
          </CardTitle>
          <div className="flex gap-2 overflow-x-auto whitespace-nowrap pb-1 scrollbar-hide">
            {CHART_TABS.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveChart(tab.key)}
                className={`text-xs px-3 py-1.5 rounded-full transition-colors font-medium border ${
                  tab.key === activeChart
                    ? "bg-brand-500 text-white border-brand-600"
                    : "text-text-tertiary hover:text-text-secondary border-border-strong bg-bg-subtle"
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

      {/* Content table */}
      <Card variant="default" padding="md">
        <CardHeader>
          <CardTitle className="text-base font-semibold text-text-primary">
            {t("analytics.contentTable.title")}
          </CardTitle>
          <Button variant="ghost" size="sm" className="text-xs">
            {t("analytics.contentTable.seeAll")}
          </Button>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[600px]">
              <thead>
                <tr className="border-b border-border-strong">
                  {(['rank','content','impressions','engagement','score','type'] as const).map((col) => (
                    <th key={col} className={`py-2 px-3 text-xs font-semibold text-text-tertiary uppercase tracking-wider ${col === 'rank' || col === 'content' ? 'text-left' : 'text-right'}`}>
                      {t(`analytics.contentTable.${col}`)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(topContent.length > 0 ? topContent : TOP_POSTS).map((post, i) => {
                  const isReal = !!post.id;
                  const rank = isReal ? i + 1 : (post as any).rank;
                  const text = isReal ? post.finalText : (post as any).text;
                  const impressions = isReal ? (post.analytics?.[0]?.impressions || 0) : (post as any).impressions;
                  const engagement = isReal ? (post.analytics?.[0]?.engagementRate ? (post.analytics[0].engagementRate * 100).toFixed(1) + '%' : '0%') : (post as any).engagement;
                  const score = isReal ? post.viralScore : (post as any).score;
                  const type = isReal ? 'Post' : (post as any).type;

                  // Dynamic color for score
                  const scoreVariant = score >= 90 ? 'success' : score >= 75 ? 'brand' : score >= 60 ? 'warning' : 'danger';

                  return (
                    <tr key={isReal ? post.id : rank} className="border-b border-border-strong/50 hover:bg-hover-micro transition-colors cursor-pointer">
                      <td className="py-3 px-3 text-text-disabled font-mono text-xs">{rank}</td>
                      <td className="py-3 px-3 max-w-xs"><p className="text-text-primary truncate">{text}</p></td>
                      <td className="py-3 px-3 text-right font-mono text-text-secondary text-xs">{impressions >= 1000 ? (impressions / 1000).toFixed(1) + 'K' : impressions}</td>
                      <td className="py-3 px-3 text-right font-mono text-text-secondary text-xs">{engagement}</td>
                      <td className="py-3 px-3 text-right"><Badge variant={scoreVariant} className="font-mono">{score}</Badge></td>
                      <td className="py-3 px-3 text-right"><Badge variant="default">{type}</Badge></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* AI Insights */}
      <Card variant="ai" padding="md">
        <CardHeader>
          <CardTitle className="text-base font-semibold text-text-primary flex items-center gap-2">
            <PenLine className="h-4 w-4 text-accent-400" />
            {t("analytics.insights")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {insights.map((insight, i) => (
              <div key={i} className="flex items-start gap-3 p-3 rounded-lg bg-hover-micro border border-border-strong">
                <insight.icon className="h-4 w-4 text-text-tertiary mt-0.5 shrink-0" />
                <div className="flex-1">
                  <p className="text-sm text-text-secondary">{insight.text}</p>
                  {insight.action && (
                    <Button variant="accent" size="sm" className="mt-2 gap-1 text-xs">
                      <ArrowRight className="h-3 w-3" />
                      {insight.action}
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
