"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { BarChart3 } from "lucide-react";
import { useTheme } from "@/lib/theme-context";

const DATA = [
  { day: "Lun 5", impressions: 312_000, reach: 234_000, followers: 142 },
  { day: "Mar 6", impressions: 285_000, reach: 198_000, followers: 118 },
  { day: "Mer 7", impressions: 410_000, reach: 311_000, followers: 213 },
  { day: "Jeu 8", impressions: 374_000, reach: 278_000, followers: 187 },
  { day: "Ven 9", impressions: 498_000, reach: 365_000, followers: 261 },
  { day: "Sam 10", impressions: 231_000, reach: 172_000, followers: 97 },
  { day: "Dim 11", impressions: 290_000, reach: 210_000, followers: 129 },
];

function formatY(value: number) {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(0)}K`;
  return String(value);
}

interface TooltipPayload {
  name: string;
  value: number;
  color: string;
}

function CustomTooltip({ active, payload, label }: { active?: boolean; payload?: TooltipPayload[]; label?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-bg-elevated border border-border-base rounded-[var(--radius-base)] px-3 py-2 text-xs shadow-lg">
      <p className="text-text-tertiary mb-1 font-medium">{label}</p>
      {payload.map((p) => (
        <div key={p.name} className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full" style={{ background: p.color }} />
          <span className="text-text-secondary capitalize">{p.name}:</span>
          <span className="text-text-primary font-mono font-semibold">{formatY(p.value)}</span>
        </div>
      ))}
    </div>
  );
}

interface Props {
  active: "impressions" | "reach" | "followers";
  isEmpty?: boolean;
}

const SERIES: Record<string, { dataKey: string; color: string; gradientId: string }> = {
  impressions: { dataKey: "impressions", color: "#F97316", gradientId: "gradImpressions" },
  reach: { dataKey: "reach", color: "#3B82F6", gradientId: "gradReach" },
  followers: { dataKey: "followers", color: "#10B981", gradientId: "gradFollowers" },
};

export function AnalyticsChart({ active, isEmpty = false }: Props) {
  const { theme } = useTheme();

  if (isEmpty) {
    return (
      <div style={{ width: '100%', height: 224 }} className="relative rounded-lg overflow-hidden bg-bg-subtle">
        <div className="absolute inset-0 shimmer" />
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2.5 pointer-events-none">
          <BarChart3 className="h-9 w-9 text-text-disabled" />
          <p className="text-sm text-text-disabled font-medium">En attente de données…</p>
          <p className="text-xs text-text-disabled opacity-60">Publiez votre premier post pour voir vos stats.</p>
        </div>
      </div>
    );
  }
  const isDark = theme === "dark";
  const series = SERIES[active] ?? SERIES.impressions;

  const gridStroke = isDark ? "rgba(255,255,255,0.05)" : "rgba(2,6,23,0.07)";
  const axisFill = isDark ? "#5C6370" : "#78849E";
  const cursorStroke = isDark ? "rgba(255,255,255,0.08)" : "rgba(2,6,23,0.1)";

  return (
    <div style={{ width: '100%', height: 224 }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={DATA} margin={{ top: 4, right: 4, left: -16, bottom: 0 }}>
          <defs>
            <linearGradient id={series.gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={series.color} stopOpacity={0.25} />
              <stop offset="95%" stopColor={series.color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
          <XAxis
            dataKey="day"
            tick={{ fill: axisFill, fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tickFormatter={formatY}
            tick={{ fill: axisFill, fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            width={52}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ stroke: cursorStroke, strokeWidth: 1 }} />
          <Area
            type="monotone"
            dataKey={series.dataKey}
            stroke={series.color}
            strokeWidth={2}
            fill={`url(#${series.gradientId})`}
            dot={false}
            activeDot={{ r: 4, fill: series.color, strokeWidth: 0 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
