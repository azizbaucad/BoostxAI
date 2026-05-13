import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toString();
}

export function formatPercent(n: number, decimals = 1): string {
  return `${n >= 0 ? "+" : ""}${n.toFixed(decimals)}%`;
}

export function getViralGrade(score: number): {
  grade: string;
  color: string;
  cssVar: string;
} {
  if (score >= 90) return { grade: "S", color: "#FFD700", cssVar: "var(--color-viral-s)" };
  if (score >= 75) return { grade: "A", color: "#4ADE80", cssVar: "var(--color-viral-a)" };
  if (score >= 60) return { grade: "B", color: "#60A5FA", cssVar: "var(--color-viral-b)" };
  if (score >= 45) return { grade: "C", color: "#FBBF24", cssVar: "var(--color-viral-c)" };
  if (score >= 30) return { grade: "D", color: "#F97316", cssVar: "var(--color-viral-d)" };
  return { grade: "F", color: "#F87171", cssVar: "var(--color-viral-f)" };
}
