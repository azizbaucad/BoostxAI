import { Injectable, Logger, BadRequestException } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";
import { ConfigService } from "@nestjs/config";
import { EncryptionService } from "../../common/services/encryption.service";
import axios from "axios";

@Injectable()
export class AnalyticsService {
  private readonly logger = new Logger(AnalyticsService.name);
  private readonly X_API_BASE = "https://api.twitter.com/2";

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    private readonly encryption: EncryptionService
  ) {}

  async getDashboardMetrics(brandId: string, days = 7) {
    const validDays = Math.min(Math.max(Math.floor(days), 1), 365);
    const since = new Date();
    since.setDate(since.getDate() - validDays);

    const entries = await this.prisma.analyticsEntry.findMany({
      where: { brandId, contentId: null, date: { gte: since } },
      orderBy: { date: "asc" },
    });

    const totals = entries.reduce(
      (acc, e) => ({
        impressions: acc.impressions + e.impressions,
        engagements: acc.engagements + e.engagements,
        reach: acc.reach + e.reach,
        likes: acc.likes + e.likes,
        retweets: acc.retweets + e.retweets,
      }),
      { impressions: 0, engagements: 0, reach: 0, likes: 0, retweets: 0 }
    );

    const latest = entries.at(-1);
    const prev = entries[0];

    return {
      period: { from: since, to: new Date(), days: validDays },
      totals,
      followerCount: latest?.followerCount ?? 0,
      engagementRate: latest?.engagementRate ?? 0,
      followerGrowth: latest && prev ? latest.followerCount - prev.followerCount : 0,
      timeline: entries.map((e) => ({
        date: e.date,
        impressions: e.impressions,
        reach: e.reach,
        engagements: e.engagements,
        followers: e.followerCount,
      })),
    };
  }

  async getTopContent(brandId: string, limit = 5) {
    const safeLimit = Math.min(Math.max(Math.floor(limit), 1), 50);
    return this.prisma.content.findMany({
      where: { brandId, status: "PUBLISHED" },
      orderBy: { viralScore: "desc" },
      take: safeLimit,
      select: {
        id: true,
        finalText: true,
        viralScore: true,
        publishedAt: true,
        xPostUrl: true,
        analytics: {
          orderBy: { date: "desc" },
          take: 1,
          select: { impressions: true, engagements: true, engagementRate: true },
        },
      },
    });
  }

  async syncFromX(brandId: string) {
    const xAccount = await this.prisma.xAccount.findFirst({ where: { brandId } });
    if (!xAccount) return { synced: 0, reason: "no_x_account" };

    try {
      const accessToken = this.encryption.decrypt(xAccount.accessTokenEnc);
      const { data } = await axios.get(`${this.X_API_BASE}/users/${xAccount.xUserId}`, {
        headers: { Authorization: `Bearer ${accessToken}` },
        params: { "user.fields": "public_metrics" },
        timeout: 10_000,
      });

      const metrics = data.data?.public_metrics;
      if (!metrics) return { synced: 0, reason: "no_metrics" };

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      // Use findFirst + upsert pattern to handle nullable contentId composite key
      await this.upsertBrandLevelEntry(brandId, today, {
        followerCount: metrics.followers_count ?? 0,
      });

      this.logger.debug(`Analytics synced for brandId=${brandId}`);
      return { synced: 1, followerCount: metrics.followers_count };
    } catch (err) {
      this.logger.warn(`X API sync failed for brandId=${brandId}: ${(err as Error).message}`);
      return { synced: 0, reason: "api_error" };
    }
  }

  async exportAnalyticsToCsv(brandId: string, days = 30): Promise<string> {
    const validDays = Math.min(Math.max(Math.floor(days), 1), 365);
    const since = new Date();
    since.setDate(since.getDate() - validDays);

    const entries = await this.prisma.analyticsEntry.findMany({
      where: { brandId, date: { gte: since } },
      orderBy: [{ date: 'asc' }, { contentId: 'asc' }],
    });

    const headers = ['date', 'contentId', 'impressions', 'reach', 'engagements', 'likes', 'retweets', 'replies', 'clicks', 'followerCount', 'engagementRate'];
    const rows = entries.map((e) => [
      new Date(e.date).toISOString().slice(0, 10),
      e.contentId ?? '',
      e.impressions,
      e.reach,
      e.engagements,
      e.likes,
      e.retweets,
      e.replies,
      e.clicks,
      e.followerCount,
      e.engagementRate.toFixed(4),
    ]);

    return [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  }

  // Brand-level daily entry (contentId=null) — avoid the null-in-composite-key Prisma issue
  private async upsertBrandLevelEntry(
    brandId: string,
    date: Date,
    data: Partial<{ followerCount: number; impressions: number; engagementRate: number }>
  ) {
    const existing = await this.prisma.analyticsEntry.findFirst({
      where: { brandId, contentId: null, date },
    });

    if (existing) {
      return this.prisma.analyticsEntry.update({
        where: { id: existing.id },
        data: { ...data, syncedAt: new Date() },
      });
    }

    return this.prisma.analyticsEntry.create({
      data: { brandId, date, contentId: undefined, ...data },
    });
  }

  async upsertContentMetrics(
    brandId: string,
    contentId: string,
    date: Date,
    metrics: Partial<{
      impressions: number;
      reach: number;
      engagements: number;
      likes: number;
      retweets: number;
      replies: number;
      clicks: number;
      engagementRate: number;
    }>
  ) {
    const day = new Date(date);
    day.setHours(0, 0, 0, 0);

    const existing = await this.prisma.analyticsEntry.findFirst({
      where: { brandId, contentId, date: day },
    });

    if (existing) {
      return this.prisma.analyticsEntry.update({
        where: { id: existing.id },
        data: { ...metrics, syncedAt: new Date() },
      });
    }

    return this.prisma.analyticsEntry.create({
      data: { brandId, contentId, date: day, ...metrics },
    });
  }
}
