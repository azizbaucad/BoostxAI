"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";
import { getViralGrade } from "@/lib/utils";

interface ViralScoreMeterProps {
  score: number;
  size?: "sm" | "md" | "lg";
  showBreakdown?: boolean;
  breakdown?: {
    hook?: number;
    trend?: number;
    brand?: number;
    timing?: number;
  };
  className?: string;
}

const SIZES = {
  sm: { r: 40, cx: 52, cy: 52, sw: 6, fontSize: "text-2xl", labelSize: "text-xs" },
  md: { r: 56, cx: 72, cy: 72, sw: 8, fontSize: "text-4xl", labelSize: "text-sm" },
  lg: { r: 72, cx: 92, cy: 92, sw: 10, fontSize: "text-5xl", labelSize: "text-base" },
};

export function ViralScoreMeter({
  score,
  size = "md",
  showBreakdown = false,
  breakdown,
  className,
}: ViralScoreMeterProps) {
  const { t } = useTranslation();
  const [displayed, setDisplayed] = useState(0);
  const animRef = useRef<number>(0);
  const { grade, color } = getViralGrade(score);
  const cfg = SIZES[size];

  const circumference = 2 * Math.PI * cfg.r;
  // Arc covers 240° (starts at 150° from top = 150° in SVG terms)
  const arcFraction = 240 / 360;
  const arcLength = circumference * arcFraction;
  const dashOffset = arcLength - (arcLength * displayed) / 100;
  const rotation = 150; // start angle

  useEffect(() => {
    let start: number | null = null;
    const duration = 800;
    const from = 0;
    const to = score;

    function step(ts: number) {
      if (!start) start = ts;
      const elapsed = ts - start;
      const progress = Math.min(elapsed / duration, 1);
      // ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayed(Math.round(from + (to - from) * eased));
      if (progress < 1) animRef.current = requestAnimationFrame(step);
    }

    animRef.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animRef.current);
  }, [score]);

  const dim = cfg.cx * 2;

  return (
    <div className={cn("flex flex-col items-center gap-4", className)}>
      <div className="relative flex items-center justify-center">
        <svg
          width={dim}
          height={dim}
          viewBox={`0 0 ${dim} ${dim}`}
          className="overflow-visible"
        >
          {/* Background arc */}
          <circle
            cx={cfg.cx}
            cy={cfg.cy}
            r={cfg.r}
            fill="none"
            style={{ stroke: "var(--color-border-strong)" }}
            strokeWidth={cfg.sw}
            strokeDasharray={`${arcLength} ${circumference - arcLength}`}
            strokeDashoffset={0}
            strokeLinecap="round"
            transform={`rotate(${rotation}, ${cfg.cx}, ${cfg.cy})`}
          />
          {/* Score arc */}
          <circle
            cx={cfg.cx}
            cy={cfg.cy}
            r={cfg.r}
            fill="none"
            stroke={color}
            strokeWidth={cfg.sw}
            strokeDasharray={`${arcLength} ${circumference - arcLength}`}
            strokeDashoffset={dashOffset}
            strokeLinecap="round"
            transform={`rotate(${rotation}, ${cfg.cx}, ${cfg.cy})`}
            style={{
              filter: `drop-shadow(0 0 8px ${color}80)`,
              transition: "stroke 0.6s ease",
            }}
          />
        </svg>
        {/* Center content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span
            className={cn("font-display font-bold leading-none tabular-nums", cfg.fontSize)}
            style={{ color }}
          >
            {displayed}
          </span>
          <span className={cn("text-text-tertiary mt-1", cfg.labelSize)}>
            Viral Score
          </span>
        </div>
      </div>

      {/* Grade badge */}
      <div
        className="px-3 py-1 rounded-full text-sm font-mono font-semibold border"
        style={{
          color,
          borderColor: `${color}40`,
          backgroundColor: `${color}15`,
        }}
      >
        Grade {grade}
      </div>

      {/* Breakdown */}
      {showBreakdown && breakdown && (
        <div className="w-full space-y-2">
          {Object.entries(breakdown).map(([key, val]) => {
            if (val === undefined) return null;
            const labels: Record<string, string> = {
              hook: t("viralPredictor.breakdown.hook"),
              trend: t("viralPredictor.breakdown.trend"),
              brand: t("viralPredictor.breakdown.brand"),
              timing: t("viralPredictor.breakdown.timing"),
            };
            return (
              <div key={key} className="flex items-center gap-3">
                <span className="text-xs text-text-tertiary w-24 shrink-0">
                  {labels[key] ?? key}
                </span>
                <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ background: "var(--color-border-strong)" }}>
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${val}%`, backgroundColor: color }}
                  />
                </div>
                <span className="text-xs font-mono text-text-secondary w-6 text-right">
                  {val}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
