"use client";

import { useState, useTransition } from "react";
import { useTranslation } from "react-i18next";
import { useBrandStore } from "@/store/brand";
import { ViralScoreMeter } from "@/components/ui/viral-score-meter";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ChevronDown, TrendingUp } from "lucide-react";

export default function ViralPredictorPage() {
  const { t } = useTranslation();
  const [content, setContent] = useState("");
  const [score, setScore] = useState<number | null>(null);
  const [isPending, startTransition] = useTransition();
  const { brands, activeBrand } = useBrandStore();
  const [brand, setBrand] = useState(() => activeBrand?.name ?? brands[0]?.name ?? '');
  const [language, setLanguage] = useState('en');

  const SUGGESTIONS = [
    { text: t("viralPredictor.suggestions.addQuestion"), gain: 12 },
    { text: t("viralPredictor.suggestions.publishTime"), gain: 8 },
    { text: t("viralPredictor.suggestions.addHashtag"), gain: 6 },
  ];

  const breakdown = score
    ? {
        hook: Math.min(100, Math.round(score * 0.9 + Math.random() * 10)),
        trend: Math.min(100, Math.round(score * 0.75 + Math.random() * 10)),
        brand: Math.min(100, Math.round(score * 1.05 + Math.random() * 5)),
        timing: Math.min(100, Math.round(score * 0.55 + Math.random() * 10)),
      }
    : undefined;

  function analyze() {
    if (!content.trim()) return;
    startTransition(() => {
      setTimeout(() => {
        setScore(Math.floor(60 + Math.random() * 35));
      }, 800);
    });
  }

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div>
        <h1 className="text-xl md:text-2xl font-display font-bold text-text-primary flex items-center gap-2">
          <TrendingUp className="h-6 w-6 text-brand-400" />
          {t("viralPredictor.title")}
        </h1>
        <p className="text-text-secondary text-sm mt-1">
          {t("viralPredictor.subtitle")}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        {/* Input zone */}
        <div className="md:col-span-1 lg:col-span-3 space-y-4">
          <Card variant="default" padding="md">
            <CardHeader>
              <CardTitle className="text-base font-semibold text-text-primary">
                {t("viralPredictor.title")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder={t("viralPredictor.placeholder")}
                rows={8}
                className="input w-full bg-bg-subtle border border-border-strong rounded-lg px-4 py-3 text-text-primary text-sm placeholder:text-text-disabled resize-none focus:outline-none focus:border-brand-500/50 focus:ring-1 focus:ring-brand-500/30 transition-colors leading-relaxed"
              />
              <div className="flex items-center justify-between mt-3">
                <div className="flex gap-3">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs text-text-tertiary">{t("viralPredictor.brandLabel")}</span>
                    <select value={brand} onChange={(e) => setBrand(e.target.value)} className="input bg-bg-subtle border border-border-strong rounded px-2 py-1 text-sm text-text-primary">
                      {brands.map((b) => (
                        <option key={b.id} value={b.name}>{b.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs text-text-tertiary">{t("viralPredictor.languageLabel")}</span>
                    <select value={language} onChange={(e) => setLanguage(e.target.value)} className="input bg-bg-subtle border border-border-strong rounded px-2 py-1 text-sm text-text-primary">
                      <option value="en">English</option>
                      <option value="fr">Français</option>
                    </select>
                  </div>
                </div>
                <span className="text-xs text-text-tertiary font-mono">
                  {content.length}/280
                </span>
              </div>
              <Button
                variant="primary"
                className="w-full mt-4 gap-2"
                onClick={analyze}
                loading={isPending}
                disabled={!content.trim()}
              >
                <TrendingUp className="h-4 w-4" />
                {t("viralPredictor.analyze")} →
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Results */}
        <div className="md:col-span-1 lg:col-span-2">
          <Card variant="metric" padding="md" className="h-full">
            <CardContent>
              {score !== null ? (
                <div className="space-y-6">
                  <ViralScoreMeter
                    score={score}
                    size="md"
                    showBreakdown
                    breakdown={breakdown}
                    className="w-full"
                  />

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-widest text-text-tertiary mb-3">
                      {t("viralPredictor.topImprovements")}
                    </p>
                    <div className="space-y-2">
                      {SUGGESTIONS.map((s, i) => (
                        <div
                          key={i}
                          className="flex items-start gap-2 p-2.5 rounded-lg bg-bg-subtle border border-border-strong"
                        >
                          <Badge variant="brand" className="shrink-0 mt-0.5">
                            +{s.gain}
                          </Badge>
                          <p className="text-xs text-text-secondary leading-relaxed">
                            {s.text}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button variant="accent" size="sm" className="flex-1 gap-1 text-xs">
                      <TrendingUp className="h-3.5 w-3.5" />
                      {t("viralPredictor.applyAll")}
                    </Button>
                    <Button variant="secondary" size="sm" className="flex-1 text-xs">
                      {t("viralPredictor.openEditor")}
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-64 text-center">
                  <div className="h-16 w-16 rounded-full bg-brand-500/10 flex items-center justify-center mb-4 border border-brand-500/20">
                    <TrendingUp className="h-8 w-8 text-brand-500" />
                  </div>
                  <p className="text-sm text-text-tertiary">
                    {t("viralPredictor.emptyState")}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
