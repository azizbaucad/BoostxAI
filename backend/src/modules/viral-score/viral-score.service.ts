import { Injectable, Logger } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";

// ─── Architecture-aligned score weights ──────────────────────────────────────
// emotion×0.22, hook×0.18, trend×0.15, brandVoice×0.12, optimalLength×0.10,
// media×0.08, hashtag×0.07, timing×0.05, audience×0.03
const WEIGHTS = {
  emotion:     0.22,
  hook:        0.18,
  trend:       0.15,
  brandVoice:  0.12,
  clarity:     0.10,  // maps to optimalLength in architecture
  media:       0.08,
  hashtag:     0.07,
  timing:      0.05,
  audience:    0.03,
} as const;

export interface ViralScoreBreakdown {
  emotion:    number;
  hook:       number;
  trend:      number;
  brandVoice: number;
  clarity:    number;
  media:      number;
  hashtag:    number;
  timing:     number;
  audience:   number;
}

export interface ViralScoreResult {
  total:           number;
  breakdown:       ViralScoreBreakdown;
  recommendations: string[];
}

// ─── Scoring patterns ─────────────────────────────────────────────────────────

const HOOK_OPENERS = [
  /^(si|imagine|voici|comment|pourquoi|saviez-vous|thread|ce que|la vérité|tout le monde)/i,
  /^[🚀💡🔥⚡✨🎯🧵]/u,
  /\?$/m,
  /^[A-ZÀ-Ü]/,  // Starts with capital
];

const EMOTION_TRIGGERS = [
  /incroyable|révolution|transformer|changer|imaginez|avenir|désormais/i,
  /exclusif|secret|découvrir|jamais vu|première fois|rare|unique/i,
  /urgent|alerte|maintenant|attention|important|critique/i,
  /[❤️😍🤩💪🙌🎉]/u,
];

const ENGAGEMENT_CTAS = [
  /RT si|retweetez|partagez|qu'en pensez-vous|votre avis|dites-moi/i,
  /commentez|rejoignez|abonnez-vous|suivez|likez/i,
  /👇|⬇️|répondez/u,
];

const AFRICAN_FINTECH_KEYWORDS = [
  /fintech|startup|africa|afrique|tech|intelligence artificielle|IA|AI|digital/i,
  /innovation|entrepreneur|croissance|#\w+africa|#\w+afrique/i,
];

const HASHTAG_PATTERN = /#\w+/g;
const MEDIA_HINT_PATTERN = /📸|🖼️|vidéo|image|graphique|infographie|visuel/iu;

@Injectable()
export class ViralScoreService {
  private readonly logger = new Logger(ViralScoreService.name);

  constructor(private readonly prisma: PrismaService) {}

  async calculateAndSave(contentId: string, text: string, brandId: string): Promise<ViralScoreResult> {
    const result = this.calculate(text);

    await this.prisma.viralScore.create({
      data: {
        contentId,
        totalScore:      result.total,
        hookScore:       result.breakdown.hook,
        emotionScore:    result.breakdown.emotion,
        trendScore:      result.breakdown.trend,
        brandVoiceScore: result.breakdown.brandVoice,
        clarityScore:    result.breakdown.clarity,
        ctaScore:        result.breakdown.hashtag, // hashtag reach maps to CTA field
        timingScore:     result.breakdown.timing,
        audienceScore:   result.breakdown.audience,
        breakdown:       result.breakdown as unknown as Record<string, number>,
        recommendations: result.recommendations,
      },
    });

    await this.prisma.content.update({
      where: { id: contentId },
      data: { viralScore: result.total },
    });

    this.logger.debug(`Viral score contentId=${contentId}: ${result.total}/100`);
    return result;
  }

  calculate(text: string): ViralScoreResult {
    const breakdown: ViralScoreBreakdown = {
      emotion:    this.scoreEmotion(text),
      hook:       this.scoreHook(text),
      trend:      this.scoreTrend(text),
      brandVoice: 75, // requires brand profile context — default neutral baseline
      clarity:    this.scoreClarity(text),
      media:      this.scoreMedia(text),
      hashtag:    this.scoreHashtag(text),
      timing:     75, // real impl uses X trending data + posting time analysis
      audience:   70, // real impl uses historical brand audience data
    };

    const total = Math.round(
      (Object.keys(WEIGHTS) as (keyof typeof WEIGHTS)[]).reduce(
        (sum, key) => sum + breakdown[key] * WEIGHTS[key],
        0
      )
    );

    return { total, breakdown, recommendations: this.generateRecommendations(breakdown) };
  }

  // Score hook strength based on first line (most critical for engagement)
  private scoreHook(text: string): number {
    const firstLine = text.split("\n")[0] ?? "";
    let score = 35;

    for (const pattern of HOOK_OPENERS) {
      if (pattern.test(firstLine)) score += 16;
    }

    // Optimal hook length: 60-120 chars
    if (firstLine.length >= 60 && firstLine.length <= 120) score += 12;
    else if (firstLine.length < 60 && firstLine.length > 20) score += 6;
    // Penalty for extremely long hooks
    if (firstLine.length > 200) score -= 20;

    return Math.min(Math.max(score, 0), 100);
  }

  // Emotional trigger strength — architecture weight 0.22 (highest)
  private scoreEmotion(text: string): number {
    let score = 35;
    for (const pattern of EMOTION_TRIGGERS) {
      if (pattern.test(text)) score += 18;
    }
    for (const pattern of ENGAGEMENT_CTAS) {
      if (pattern.test(text)) score += 8;
    }
    return Math.min(score, 100);
  }

  // Optimal length & clarity
  private scoreClarity(text: string): number {
    const words = text.trim().split(/\s+/).length;
    const sentences = text.split(/[.!?]/).filter((s) => s.trim().length > 0).length;
    const avgLen = words / Math.max(sentences, 1);
    let score = 65;

    // Tweet sweet spot: 70-200 words
    if (words >= 70 && words <= 200) score += 20;
    else if (words < 70 && words >= 30) score += 10;
    else if (words > 280) score -= 20;

    // Short sentences = clarity
    if (avgLen <= 12) score += 15;
    else if (avgLen <= 18) score += 5;
    else if (avgLen > 25) score -= 10;

    return Math.min(Math.max(score, 0), 100);
  }

  // Trend alignment with African tech/fintech ecosystem
  private scoreTrend(text: string): number {
    let score = 45;
    for (const pattern of AFRICAN_FINTECH_KEYWORDS) {
      if (pattern.test(text)) score += 18;
    }
    return Math.min(score, 100);
  }

  // Hashtag strategy score
  private scoreHashtag(text: string): number {
    const hashtags = text.match(HASHTAG_PATTERN) ?? [];
    if (hashtags.length === 0) return 30;
    if (hashtags.length >= 1 && hashtags.length <= 3) return 90;
    if (hashtags.length <= 5) return 75;
    // Too many hashtags = spam signal
    return 40;
  }

  // Media recommendation signal
  private scoreMedia(text: string): number {
    return MEDIA_HINT_PATTERN.test(text) ? 85 : 55;
  }

  private generateRecommendations(b: ViralScoreBreakdown): string[] {
    const recs: string[] = [];

    if (b.hook < 55) {
      recs.push("🎣 Renforcez l'accroche : commencez par une question choc, une statistique surprenante ou un emoji fort.");
    }
    if (b.emotion < 55) {
      recs.push("💥 Augmentez l'impact émotionnel : utilisez des mots qui inspirent, surprennent ou créent de l'urgence.");
    }
    if (b.hashtag < 60) {
      recs.push("🏷️ Ajoutez 1-3 hashtags stratégiques (#AfricanStartup, #FinTechAfrica, etc.) pour booster la portée.");
    }
    if (b.clarity < 60) {
      recs.push("✏️ Simplifiez : visez des phrases de 10-15 mots max. Un message clair = plus de retweets.");
    }
    if (b.trend < 60) {
      recs.push("📈 Intégrez un mot-clé tendance du secteur tech/fintech africain pour aligner avec les recherches actuelles.");
    }
    if (b.media < 65) {
      recs.push("🖼️ Mentionnez un visuel ou infographie : les tweets avec média ont 3× plus d'engagement.");
    }

    return recs.slice(0, 4); // Max 4 recommendations
  }
}
