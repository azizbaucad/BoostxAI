"use client";

import { motion } from "framer-motion";
import { cn, formatNumber, formatPercent } from "@/lib/utils";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

interface MetricCardProps {
  label: string;
  value: number | string;
  change?: number;
  changeLabel?: string;
  className?: string;
  variant?: "default" | "positive" | "negative" | "neutral";
  suffix?: string;
  sparkline?: number[];
  index?: number;
}

export function MetricCard({
  label,
  value,
  change,
  changeLabel,
  className,
  variant,
  suffix = "",
  sparkline,
  index = 0,
}: MetricCardProps) {
  const autoVariant =
    variant ??
    (change === undefined ? "neutral" : change > 0 ? "positive" : change < 0 ? "negative" : "neutral");

  const borderColor = {
    positive: "border-l-success-500",
    negative: "border-l-danger-500",
    neutral: "border-l-border-strong",
    default: "border-l-border-strong",
  }[autoVariant];

  const changeColor = {
    positive: "text-success-400",
    negative: "text-danger-400",
    neutral: "text-text-tertiary",
    default: "text-text-tertiary",
  }[autoVariant];

  const TrendIcon =
    autoVariant === "positive"
      ? TrendingUp
      : autoVariant === "negative"
      ? TrendingDown
      : Minus;

  return (
    <div
      style={{ transitionDelay: `${index * 70}ms` }}
      className={cn(
        "bg-bg-elevated border border-border-strong rounded-[var(--radius-base)] p-5 border-l-[3px] transition-colors duration-200 cursor-default",
        borderColor,
        className
      )}
    >
      <p className="text-xs font-medium text-text-secondary uppercase tracking-wider mb-2">
        {label}
      </p>
      <p className="text-3xl font-mono font-bold text-text-primary leading-none mb-2 tracking-tight">
        {typeof value === "number" ? formatNumber(value) : value}
        {suffix && <span className="text-lg font-display text-text-secondary ml-1">{suffix}</span>}
      </p>
      {change !== undefined && (
        <div className={cn("flex items-center gap-1 text-xs font-mono", changeColor)}>
          <TrendIcon className="h-3.5 w-3.5" />
          <span>{formatPercent(change)}</span>
          {changeLabel && (
            <span className="text-text-tertiary text-xs ml-1">{changeLabel}</span>
          )}
        </div>
      )}
      {sparkline && sparkline.length > 0 && (
        <div className="mt-3 h-10 transition-colors duration-200">
          <Sparkline values={sparkline} positive={autoVariant === "positive"} />
        </div>
      )}
    </div>
  );
}

export function MetricCardSkeleton({ index = 0 }: { index?: number }) {
  return (
    <div
      className="bg-bg-elevated border border-border-base rounded-[var(--radius-base)] p-5 border-l-[3px] border-l-border-strong animate-pulse"
      style={{ animationDelay: `${index * 70}ms` }}
    >
      <div className="h-3 w-24 rounded bg-bg-subtle mb-3" />
      <div className="h-8 w-32 rounded bg-bg-subtle mb-2" />
      <div className="h-3 w-20 rounded bg-bg-subtle mb-3" />
      <div className="h-10 w-full rounded bg-bg-subtle" />
    </div>
  );
}

function Sparkline({ values, positive }: { values: number[]; positive: boolean }) {
  const max = Math.max(...values);
  const min = Math.min(...values);
  const range = max - min || 1;
  const width = 100;
  const height = 40;
  const step = width / (values.length - 1);

  const points = values
    .map((v, i) => {
      const x = i * step;
      const y = height - ((v - min) / range) * height;
      return `${x},${y}`;
    })
    .join(" ");

  const fill = positive ? "rgba(74,222,128,0.15)" : "rgba(248,113,113,0.15)";
  const stroke = positive ? "#4ADE80" : "#F87171";
  const last = values[values.length - 1];
  const lastX = (values.length - 1) * step;
  const lastY = height - ((last - min) / range) * height;
  const fillPoints = `0,${height} ${points} ${width},${height}`;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full overflow-visible">
      <polygon points={fillPoints} fill={fill} />
      <polyline points={points} fill="none" stroke={stroke} strokeWidth="1.5" strokeLinecap="round" />
      <circle cx={lastX} cy={lastY} r="2.5" fill={stroke} />
    </svg>
  );
}
