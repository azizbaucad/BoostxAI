import { Injectable, OnModuleInit } from "@nestjs/common";
import { TrpcService } from "./trpc.service";
import { BrandService } from "../modules/brand/brand.service";
import { ContentService } from "../modules/content/content.service";
import { AnalyticsService } from "../modules/analytics/analytics.service";
import { ViralScoreService } from "../modules/viral-score/viral-score.service";
import { AuthService } from "../modules/auth/auth.service";
import { z } from "zod";
import * as trpcExpress from "@trpc/server/adapters/express";
import type { Express } from "express";

@Injectable()
export class TrpcRouter implements OnModuleInit {
  constructor(
    private readonly trpc: TrpcService,
    private readonly brand: BrandService,
    private readonly content: ContentService,
    private readonly analytics: AnalyticsService,
    private readonly viralScore: ViralScoreService,
    private readonly auth: AuthService,
  ) {}

  appRouter = this.trpc.router({
    // ─── Auth ───────────────────────────────────────────────────────
    auth: this.trpc.router({
      me: this.trpc.protectedProcedure.query(({ ctx }) => this.auth.getProfile(ctx.userId!)),
    }),

    // ─── Brands ─────────────────────────────────────────────────────
    brand: this.trpc.router({
      list: this.trpc.orgProcedure
        .query(({ ctx }) => this.brand.getBrands(ctx.organizationId!)),

      get: this.trpc.orgProcedure
        .input(z.object({ brandId: z.string() }))
        .query(({ input, ctx }) => this.brand.getBrand(input.brandId, ctx.organizationId!)),

      create: this.trpc.orgProcedure
        .input(z.object({
          name: z.string().min(1).max(100),
          handle: z.string().max(50).optional(),
          industry: z.string().max(50).optional(),
          logoUrl: z.string().url().optional(),
          colorPrimary: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
        }))
        .mutation(({ input, ctx }) => this.brand.createBrand(ctx.organizationId!, input)),

      updateVoice: this.trpc.orgProcedure
        .input(z.object({
          brandId: z.string(),
          tone: z.string().max(50).optional(),
          personality: z.array(z.string().max(50)).max(10).optional(),
          keywords: z.array(z.string().max(50)).max(20).optional(),
          forbidden: z.array(z.string().max(50)).max(20).optional(),
          language: z.string().max(10).optional(),
        }))
        .mutation(({ input: { brandId, ...dto }, ctx }) =>
          this.brand.upsertBrandVoice(brandId, ctx.organizationId!, dto)
        ),
    }),

    // ─── Content ────────────────────────────────────────────────────
    content: this.trpc.router({
      list: this.trpc.orgProcedure
        .input(z.object({ brandId: z.string(), status: z.string().optional() }))
        .query(({ input }) => this.content.getContents(input.brandId, input.status)),

      get: this.trpc.orgProcedure
        .input(z.object({ contentId: z.string(), brandId: z.string() }))
        .query(({ input }) => this.content.getContent(input.contentId, input.brandId)),

      schedule: this.trpc.orgProcedure
        .input(z.object({
          contentId: z.string(),
          brandId: z.string(),
          scheduledAt: z.string().datetime(),
        }))
        .mutation(({ input }) =>
          this.content.schedulePost(input.contentId, input.brandId, new Date(input.scheduledAt))
        ),

      delete: this.trpc.orgProcedure
        .input(z.object({ contentId: z.string(), brandId: z.string() }))
        .mutation(({ input }) => this.content.deleteContent(input.contentId, input.brandId)),
    }),

    // ─── Analytics ──────────────────────────────────────────────────
    analytics: this.trpc.router({
      dashboard: this.trpc.orgProcedure
        .input(z.object({ brandId: z.string(), days: z.number().int().min(1).max(365).optional() }))
        .query(({ input }) => this.analytics.getDashboardMetrics(input.brandId, input.days)),

      topContent: this.trpc.orgProcedure
        .input(z.object({ brandId: z.string(), limit: z.number().int().min(1).max(50).optional() }))
        .query(({ input }) => this.analytics.getTopContent(input.brandId, input.limit)),
    }),

    // ─── Viral Score ─────────────────────────────────────────────────
    viralScore: this.trpc.router({
      calculate: this.trpc.orgProcedure
        .input(z.object({ text: z.string().min(10).max(2000) }))
        .query(({ input }) => this.viralScore.calculate(input.text)),

      calculateAndSave: this.trpc.orgProcedure
        .input(z.object({ contentId: z.string(), brandId: z.string(), text: z.string().min(10).max(2000) }))
        .mutation(({ input }) =>
          this.viralScore.calculateAndSave(input.contentId, input.text, input.brandId)
        ),
    }),

    // ─── Content Generation (orchestrated) ───────────────────────────
    generate: this.trpc.router({
      orchestrate: this.trpc.orgProcedure
        .input(z.object({
          brandId: z.string(),
          prompt:  z.string().min(10).max(500),
          type:    z.enum(["TWEET", "THREAD", "REPLY", "QUOTE"]).optional(),
          tone:    z.string().max(50).optional(),
        }))
        .mutation(({ input: { brandId, ...dto } }) =>
          this.content.generateWithOrchestrator(brandId, dto)
        ),
    }),
  });

  onModuleInit() {}

  applyMiddleware(app: Express) {
    app.use(
      "/trpc",
      trpcExpress.createExpressMiddleware({
        router: this.appRouter,
        createContext: this.trpc.createContext.bind(this.trpc),
      })
    );
  }
}

export type AppRouter = TrpcRouter["appRouter"];
