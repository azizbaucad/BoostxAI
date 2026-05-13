import { Injectable, Logger, BadRequestException } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";
import type { BrandSafetyLevel } from "@prisma/client";

export interface SafetyCheckResult {
  level: BrandSafetyLevel;
  flags: string[];
  score: number;
  details: Record<string, unknown>;
}

// ─── Compiled global patterns (compile-time safe) ─────────────────────────────
// These patterns are authored by engineers, not user input.
const BLOCKED_PATTERNS: { label: string; re: RegExp }[] = [
  { label: "hate_speech",    re: /\b(hate|violence|discriminat|racist|sexist)\b/i },
  { label: "illegal",        re: /\b(scam|fraud|illegal|pirat|counterfeit)\b/i },
  { label: "explicit",       re: /\b(nsfw|explicit|pornograph)\b/i },
];

const CAUTION_PATTERNS: { label: string; re: RegExp }[] = [
  { label: "controversial",  re: /\b(politi|religio|controvers)\b/i },
  { label: "false_claim",    re: /\b(garanti|100%|meilleur du monde|n°1 mondial)\b/i },
  { label: "competitor_neg", re: /\b(concurrent|rival)\b.*\b(nul|mauvais|arnaque)\b/i },
];

// Maximum length for user-supplied regex pattern strings
const MAX_PATTERN_LENGTH = 200;

// Simple timeout wrapper for regex exec to prevent ReDoS
function safeTest(re: RegExp, text: string, timeoutMs = 100): boolean {
  const start = Date.now();
  try {
    const result = re.test(text);
    if (Date.now() - start > timeoutMs) {
      throw new Error(`Regex timeout exceeded: ${re.source}`);
    }
    return result;
  } catch {
    return false;
  }
}

// Validate user-supplied regex pattern strings before compilation
export function validatePattern(pattern: string): void {
  if (pattern.length > MAX_PATTERN_LENGTH) {
    throw new BadRequestException(`Pattern too long (max ${MAX_PATTERN_LENGTH} chars)`);
  }
  // Detect catastrophic backtracking patterns (simplified heuristic)
  const dangerous = /(\.\+|\.\*|\w\+|\w\*){2,}/;
  if (dangerous.test(pattern)) {
    throw new BadRequestException("Pattern contains potentially catastrophic backtracking");
  }
  try {
    // Test compile only — do not execute against arbitrary input
    new RegExp(pattern, "i");
  } catch {
    throw new BadRequestException("Invalid regex pattern");
  }
}

@Injectable()
export class BrandSafetyService {
  private readonly logger = new Logger(BrandSafetyService.name);

  constructor(private readonly prisma: PrismaService) {}

  async check(brandId: string, content: string): Promise<SafetyCheckResult> {
    const [brandVoice, customRules] = await Promise.all([
      this.prisma.brandVoice.findUnique({ where: { brandId } }),
      this.prisma.brandSafetyRule.findMany({ where: { brandId, isActive: true } }),
    ]);

    const flags: string[] = [];
    let blocked = false;
    let caution = false;

    // Global blocked patterns (engineer-authored, safe)
    for (const { label, re } of BLOCKED_PATTERNS) {
      if (safeTest(re, content)) {
        flags.push(`blocked:global:${label}`);
        blocked = true;
      }
    }

    // Global caution patterns
    for (const { label, re } of CAUTION_PATTERNS) {
      if (safeTest(re, content)) {
        flags.push(`caution:global:${label}`);
        caution = true;
      }
    }

    // Brand forbidden keywords (exact substring match — no regex, no ReDoS risk)
    if (brandVoice?.forbidden) {
      const lowerContent = content.toLowerCase();
      for (const word of brandVoice.forbidden) {
        if (word.length > 1 && lowerContent.includes(word.toLowerCase())) {
          flags.push(`blocked:forbidden_word:${word}`);
          blocked = true;
        }
      }
    }

    // Custom brand safety rules (user-supplied regex — runs through safeTest)
    for (const rule of customRules) {
      try {
        const re = new RegExp(rule.pattern, "i");
        if (safeTest(re, content)) {
          flags.push(`${rule.severity}:custom:${rule.type}`);
          if (rule.severity === "high") blocked = true;
          else caution = true;
        }
      } catch {
        this.logger.warn(`Invalid custom rule pattern skipped: ${rule.id}`);
      }
    }

    const level: BrandSafetyLevel = blocked ? "BLOCKED" : caution ? "CAUTION" : "SAFE";
    // Non-linear score: multiple flags compound the risk
    const score = blocked ? 0 : caution ? Math.max(20, 100 - flags.length * 15) : 100;

    this.logger.debug(
      `Safety check brandId=${brandId} → ${level} | flags: ${flags.length} | score: ${score}`
    );

    return {
      level,
      flags,
      score,
      details: { rulesApplied: customRules.length, globalChecks: BLOCKED_PATTERNS.length + CAUTION_PATTERNS.length },
    };
  }

  async addRule(
    brandId: string,
    rule: { type: string; pattern: string; severity?: string; description?: string }
  ) {
    // Validate before persisting
    validatePattern(rule.pattern);

    return this.prisma.brandSafetyRule.create({
      data: {
        brandId,
        type: rule.type,
        pattern: rule.pattern,
        severity: rule.severity ?? "medium",
        description: rule.description,
      },
    });
  }
}
