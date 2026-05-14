import { Injectable, Logger, NotFoundException, ServiceUnavailableException, BadRequestException, Inject } from "@nestjs/common";
import { InjectQueue } from "@nestjs/bull";
import type { Queue } from "bull";
import Anthropic from "@anthropic-ai/sdk";
import { ConfigService } from "@nestjs/config";
import { PrismaService } from "../../prisma/prisma.service";
import { BrandService } from "../brand/brand.service";
import { ViralScoreService } from "../viral-score/viral-score.service";
import { BrandSafetyService } from "../../ai/brand-safety/brand-safety.service";
import { PostHogService } from "../../monitoring/posthog.service";
import { contentOrchestrator } from "../../ai/agents/content-orchestrator";
import type { GenerateContentDto } from "./dto/generate-content.dto";
import type { BulkScheduleDto } from "./dto/bulk-schedule.dto";
import type { Response } from "express";
import { PublisherService } from "../publisher/publisher.service";

@Injectable()
export class ContentService {
  private readonly logger = new Logger(ContentService.name);
  private readonly anthropic: Anthropic;

  constructor(
    private readonly prisma: PrismaService,
    private readonly brandService: BrandService,
    private readonly viralScore: ViralScoreService,
    private readonly brandSafety: BrandSafetyService,
    private readonly config: ConfigService,
    private readonly posthog: PostHogService,
   @InjectQueue("content-generation") private readonly queue: Queue,
   private readonly publisher: PublisherService,
  ) {
    this.anthropic = new Anthropic({ apiKey: config.get("ANTHROPIC_API_KEY") });
  }

  private async callAnthropicWithRetry(
    params: Parameters<Anthropic['messages']['stream']>[0],
    maxRetries = 3,
  ) {
    for (let attempt = 0; attempt < maxRetries; attempt++) {
      try {
        return this.anthropic.messages.stream(params);
      } catch (err: unknown) {
        const status = (err as { status?: number })?.status;
        const isRetryable = status === 529 || status === 429 || status === 503;
        if (!isRetryable || attempt === maxRetries - 1) throw err;
        const backoff = Math.pow(2, attempt) * 1000 + Math.random() * 500;
        this.logger.warn(`Anthropic ${status} — retry ${attempt + 1} in ${Math.round(backoff)}ms`);
        await new Promise((r) => setTimeout(r, backoff));
      }
    }
    throw new ServiceUnavailableException('Anthropic API unavailable after retries');
  }

  private async deductCredits(orgId: string, cost: number, description: string): Promise<void> {
    const org = await this.prisma.organization.update({
      where: { id: orgId },
      data: { aiCreditsBalance: { decrement: cost } },
      select: { aiCreditsBalance: true },
    });
    await this.prisma.creditLedger.create({
      data: {
        organizationId: orgId,
        amount: -cost,
        operation: 'CONSUME',
        balanceAfter: org.aiCreditsBalance,
        description,
      },
    });
  }

  async generateStream(brandId: string, dto: GenerateContentDto, res: Response, orgId?: string) {
    const brand = await this.brandService.getBrandForContent(brandId);
    const systemPrompt = this.buildSystemPrompt(brand);

    // Create draft content record
    const content = await this.prisma.content.create({
      data: {
        brandId,
        type: dto.type ?? "TWEET",
        status: "GENERATING",
        prompt: dto.prompt,
      },
    });

    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    res.flushHeaders();

    let fullText = "";

    try {
      const stream = await this.callAnthropicWithRetry({
        model: "claude-sonnet-4-6",
        max_tokens: 1024,
        system: systemPrompt,
        messages: [{ role: "user", content: this.buildUserPrompt(dto) }],
      });

      for await (const event of stream) {
        if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
          const chunk = event.delta.text;
          fullText += chunk;
          res.write(`data: ${JSON.stringify({ chunk })}\n\n`);
        }
      }

      // Post-generation: safety check + viral score
      const [safety, score] = await Promise.all([
        this.brandSafety.check(brandId, fullText),
        this.viralScore.calculateAndSave(content.id, fullText, brandId),
      ]);

      const CREDIT_COST = dto.type === "THREAD" ? 3 : 1;
      await Promise.all([
        this.prisma.content.update({
          where: { id: content.id },
          data: {
            status: "READY",
            finalText: fullText,
            safetyLevel: safety.level,
            safetyFlags: safety.flags,
            viralScore: score.total,
            generatedAt: new Date(),
            aiModel: "claude-sonnet-4-6",
          },
        }),
        orgId
          ? this.deductCredits(orgId, CREDIT_COST, `Content generation ${content.id}`)
          : Promise.resolve(),
      ]);

      this.posthog.capture('content_generated', {
        organizationId: orgId,
        contentId: content.id,
        brandId,
        type: dto.type ?? 'TWEET',
        model: 'claude-sonnet-4-6',
        viralScore: score.total,
        safetyLevel: safety.level,
        creditsCost: CREDIT_COST,
        mode: 'stream',
      });

      res.write(
        `data: ${JSON.stringify({
          done: true,
          contentId: content.id,
          viralScore: score.total,
          safetyLevel: safety.level,
          recommendations: score.recommendations,
        })}\n\n`
      );
    } catch (err) {
      this.logger.error("Content generation failed", err);
      await this.prisma.content.update({
        where: { id: content.id },
        data: { status: "FAILED" },
      });
      res.write(`data: ${JSON.stringify({ error: "Generation failed" })}\n\n`);
    } finally {
      res.end();
    }
  }

  // LangGraph orchestrated generation — higher quality, multi-step refinement
  // Used when dto.useOrchestrator = true (non-streaming, returns full result)
  async generateWithOrchestrator(brandId: string, dto: GenerateContentDto, orgId?: string) {
    const brand = await this.brandService.getBrandForContent(brandId);
    const voice = brand.brandVoice;

    const content = await this.prisma.content.create({
      data: { brandId, type: dto.type ?? "TWEET", status: "GENERATING", prompt: dto.prompt },
    });

    const ORCHESTRATOR_TIMEOUT_MS = 60_000;

    try {
      const orchestratorPromise = contentOrchestrator.invoke({
        brandName:  brand.name,
        industry:   brand.industry ?? "",
        tone:       dto.tone ?? voice?.tone ?? "professional",
        keywords:   voice?.keywords ?? [],
        forbidden:  voice?.forbidden ?? [],
        prompt:     dto.prompt,
        type:       (dto.type as "TWEET" | "THREAD") ?? "TWEET",
        language:   voice?.language ?? "fr",
      });

      const timeoutPromise = new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error("LangGraph orchestrator timeout")), ORCHESTRATOR_TIMEOUT_MS)
      );

      const result = await Promise.race([orchestratorPromise, timeoutPromise]);

      const finalText: string = result.finalContent ?? "";
      const [safety, score] = await Promise.all([
        this.brandSafety.check(brandId, finalText),
        this.viralScore.calculateAndSave(content.id, finalText, brandId),
      ]);

      const CREDIT_COST = dto.type === "THREAD" ? 5 : 2; // orchestrator costs more
      await Promise.all([
        this.prisma.content.update({
          where: { id: content.id },
          data: {
            status:      "READY",
            finalText,
            safetyLevel: safety.level,
            safetyFlags: safety.flags,
            viralScore:  score.total,
            generatedAt: new Date(),
            aiModel:     "claude-sonnet-4-6+langgraph",
          },
        }),
        orgId
          ? this.deductCredits(orgId, CREDIT_COST, `Orchestrator generation ${content.id}`)
          : Promise.resolve(),
      ]);

      this.posthog.capture('content_generated', {
        organizationId: orgId,
        contentId: content.id,
        brandId,
        type: dto.type ?? 'TWEET',
        model: 'claude-sonnet-4-6+langgraph',
        viralScore: score.total,
        safetyLevel: safety.level,
        creditsCost: CREDIT_COST,
        mode: 'orchestrator',
      });

      return {
        contentId:       content.id,
        finalText,
        viralScore:      score.total,
        safetyLevel:     safety.level,
        recommendations: score.recommendations,
        breakdown:       score.breakdown,
      };
    } catch (err) {
      await this.prisma.content.update({ where: { id: content.id }, data: { status: "FAILED" } });
      throw err;
    }
  }

  async getContents(brandId: string, status?: string, page = 1, pageSize = 20) {
    const where = { brandId, ...(status ? { status: status as never } : {}) };
    const total = await this.prisma.content.count({ where });
    const items = await this.prisma.content.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
      select: {
        id: true,
        type: true,
        status: true,
        finalText: true,
        viralScore: true,
        safetyLevel: true,
        mediaUrls: true,
        mediaThumbUrls: true,
        scheduledAt: true,
        createdAt: true,
        publishedAt: true,
        xPostUrl: true,
      },
    });

    return { total, page, pageSize, items };
  }

  async getContent(contentId: string, brandId: string) {
    const content = await this.prisma.content.findFirst({
      where: { id: contentId, brandId },
      include: { viralScores: { orderBy: { calculatedAt: "desc" }, take: 1 }, scheduledPost: true },
    });
    if (!content) throw new NotFoundException("Content not found");
    return content;
  }

  async schedulePost(contentId: string, brandId: string, scheduledAt: Date) {
    const content = await this.getContent(contentId, brandId);

    const existing = await this.prisma.scheduledPost.findUnique({ where: { contentId } });
    if (existing) {
      return this.prisma.scheduledPost.update({
        where: { contentId },
        data: { scheduledAt, status: "PENDING" },
      });
    }

    const post = await this.prisma.scheduledPost.create({
      data: { contentId, brandId, scheduledAt },
    });

    // Enqueue BullMQ job
    const delay = scheduledAt.getTime() - Date.now();
    const job = await this.queue.add(
      "publish",
      { contentId, brandId },
      { delay: Math.max(delay, 0), attempts: 3, backoff: { type: "exponential", delay: 5000 } }
    );

    await this.prisma.scheduledPost.update({
      where: { id: post.id },
      data: { jobId: String(job.id) },
    });

    return post;
  }

  async deleteContent(contentId: string, brandId: string) {
    await this.getContent(contentId, brandId);
    await this.prisma.content.update({
      where: { id: contentId },
      data: { status: "ARCHIVED" },
    });
    return { success: true };
  }

  async getCalendar(brandId: string, from: Date, to: Date) {
    const contents = await this.prisma.content.findMany({
      where: {
        brandId,
        scheduledAt: { gte: from, lte: to },
        status: { notIn: ['ARCHIVED', 'FAILED'] },
      },
      orderBy: { scheduledAt: 'asc' },
      select: {
        id: true,
        type: true,
        status: true,
        finalText: true,
        scheduledAt: true,
        publishedAt: true,
        xPostUrl: true,
        viralScore: true,
      },
    });

    // Group by date (YYYY-MM-DD)
    const grouped: Record<string, typeof contents> = {};
    for (const c of contents) {
      const day = (c.scheduledAt ?? new Date()).toISOString().slice(0, 10);
      if (!grouped[day]) grouped[day] = [];
      grouped[day].push(c);
    }

    return { from: from.toISOString(), to: to.toISOString(), days: grouped };
  }

  async bulkSchedule(brandId: string, dto: BulkScheduleDto) {
    const results: Array<{ index: number; contentId?: string; scheduledAt?: string; error?: string }> = [];

    for (let i = 0; i < dto.items.length; i++) {
      const item = dto.items[i];
      try {
        const scheduledAt = new Date(item.scheduledAt);
        if (scheduledAt <= new Date()) {
          results.push({ index: i, error: 'scheduledAt must be in the future' });
          continue;
        }

        const content = await this.prisma.content.create({
          data: {
            brandId,
            type: item.type ?? 'TWEET',
            status: 'APPROVED',
            finalText: item.text,
            thread: item.threadTweets ? JSON.stringify(item.threadTweets) : undefined,
            scheduledAt,
          },
        });

        await this.prisma.scheduledPost.create({
          data: { contentId: content.id, brandId, scheduledAt },
        });

        const delay = scheduledAt.getTime() - Date.now();
        const job = await this.queue.add(
          'publish',
          { contentId: content.id, brandId },
          { delay: Math.max(delay, 0), attempts: 3, backoff: { type: 'exponential', delay: 5000 } }
        );

        await this.prisma.scheduledPost.update({
          where: { contentId: content.id },
          data: { jobId: String(job.id) },
        });

        results.push({ index: i, contentId: content.id, scheduledAt: scheduledAt.toISOString() });
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Unknown error';
        results.push({ index: i, error: msg });
      }
    }

    const succeeded = results.filter((r) => !r.error).length;
    const failed = results.filter((r) => r.error).length;
    return { total: dto.items.length, succeeded, failed, results };
  }

  async exportToCsv(brandId: string, status?: string): Promise<string> {
    const contents = await this.prisma.content.findMany({
      where: { brandId, status: status ? (status as never) : { not: 'ARCHIVED' } },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        type: true,
        status: true,
        finalText: true,
        viralScore: true,
        safetyLevel: true,
        scheduledAt: true,
        publishedAt: true,
        createdAt: true,
        xPostUrl: true,
        aiModel: true,
      },
    });

    const headers = ['id', 'type', 'status', 'viralScore', 'safetyLevel', 'scheduledAt', 'publishedAt', 'createdAt', 'xPostUrl', 'aiModel', 'text'];
    const rows = contents.map((c) => [
      c.id,
      c.type,
      c.status,
      c.viralScore ?? '',
      c.safetyLevel ?? '',
      c.scheduledAt?.toISOString() ?? '',
      c.publishedAt?.toISOString() ?? '',
      c.createdAt.toISOString(),
      c.xPostUrl ?? '',
      c.aiModel ?? '',
      `"${(c.finalText ?? '').replace(/"/g, '""')}"`,
    ]);

    return [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  }

  private buildSystemPrompt(brand: { name: string; industry: string | null; brandVoice: { systemPrompt: string | null; tone: string; personality: string[]; keywords: string[]; forbidden: string[]; language: string } | null }): string {
    if (brand.brandVoice?.systemPrompt) return brand.brandVoice.systemPrompt;

    const voice = brand.brandVoice;
    return [
      `Tu es l'expert en création de contenu X (Twitter) pour la marque ${brand.name}${brand.industry ? ` dans le secteur ${brand.industry}` : ""}.`,
      voice ? `Ton de communication : ${voice.tone}. Personnalité : ${voice.personality.join(", ")}.` : "",
      voice?.keywords?.length ? `Mots-clés à intégrer naturellement : ${voice.keywords.join(", ")}.` : "",
      voice?.forbidden?.length ? `Mots et sujets à éviter absolument : ${voice.forbidden.join(", ")}.` : "",
      `Langue principale : ${voice?.language ?? "fr"}.`,
      "Génère du contenu optimisé pour l'engagement, avec une accroche forte, du contenu de valeur et un appel à l'action.",
      "Respecte la limite de 280 caractères pour les tweets simples. Pour les threads, numérote chaque tweet (1/, 2/, etc.).",
    ]
      .filter(Boolean)
      .join("\n");
  }

  private buildUserPrompt(dto: GenerateContentDto): string {
    const parts = [`Crée un ${dto.type === "THREAD" ? "thread" : "tweet"} sur le sujet suivant : ${dto.prompt}`];
    if (dto.tone) parts.push(`Ton souhaité : ${dto.tone}`);
    if (dto.targetAudience) parts.push(`Audience cible : ${dto.targetAudience}`);
    if (dto.includeHashtags) parts.push("Inclure des hashtags pertinents.");
    if (dto.includeEmojis !== false) parts.push("Utilise des emojis de façon modérée et pertinente.");
    return parts.join("\n");
  }

  // Create content manually (from UI) with optional mediaUrls, thumbnails and scheduling
  async createManualContent(
    brandId: string,
    opts: { text: string; type?: "TWEET" | "THREAD" | "REPLY" | "QUOTE"; mediaUrls?: string[]; mediaThumbUrls?: string[]; scheduledAt?: Date }
  ) {
    const content = await this.prisma.content.create({
      data: {
        brandId,
        type: opts.type ?? "TWEET",
        status: opts.scheduledAt ? "SCHEDULED" : "READY",
        finalText: opts.text,
        mediaUrls: opts.mediaUrls ?? [],
        // store thumbnails if any
        mediaThumbUrls: opts.mediaThumbUrls ?? [],
        scheduledAt: opts.scheduledAt,
        generatedAt: new Date(),
      },
    });

    if (opts.scheduledAt) {
      await this.schedulePost(content.id, brandId, opts.scheduledAt);
      return content;
    }

    // Publish immediately (best-effort)
    try {
      if (content.type === "THREAD") {
        await this.publisher.publishThread(content.id, brandId);
      } else {
        await this.publisher.publishTweet(content.id, brandId);
      }
    } catch (err) {
      this.logger.warn(`Immediate publish failed for content ${content.id}: ${err instanceof Error ? err.message : 'unknown'}`);
      // leave content status as READY or set FAILED depending on failure
    }

    return content;
  }
}
