import { Test, TestingModule } from '@nestjs/testing';
import { AnalyticsService } from '../analytics.service';
import { PrismaService } from '../../../prisma/prisma.service';
import { ConfigService } from '@nestjs/config';
import { EncryptionService } from '../../../common/services/encryption.service';

jest.mock('axios');
import axios from 'axios';
const mockedAxios = axios as jest.Mocked<typeof axios>;

const mockPrisma = {
  analyticsEntry: {
    findMany: jest.fn(),
    findFirst: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
  },
  content: { findMany: jest.fn() },
  xAccount: { findFirst: jest.fn() },
};

const mockConfig = { get: jest.fn() };
const mockEncryption = { encrypt: jest.fn(), decrypt: jest.fn(() => 'access-token') };

describe('AnalyticsService', () => {
  let service: AnalyticsService;

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AnalyticsService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: ConfigService, useValue: mockConfig },
        { provide: EncryptionService, useValue: mockEncryption },
      ],
    }).compile();

    service = module.get<AnalyticsService>(AnalyticsService);
  });

  // ── getDashboardMetrics ───────────────────────────────────────────────────

  describe('getDashboardMetrics', () => {
    it('returns totals and timeline for given days', async () => {
      const today = new Date();
      const entries = [
        { date: today, impressions: 1000, engagements: 50, reach: 800, likes: 30, retweets: 10, followerCount: 500, engagementRate: 5.0 },
        { date: today, impressions: 2000, engagements: 120, reach: 1600, likes: 80, retweets: 25, followerCount: 520, engagementRate: 6.0 },
      ];
      mockPrisma.analyticsEntry.findMany.mockResolvedValue(entries);

      const result = await service.getDashboardMetrics('brand-1', 7);

      expect(result.totals.impressions).toBe(3000);
      expect(result.totals.engagements).toBe(170);
      expect(result.followerCount).toBe(520);
      expect(result.timeline).toHaveLength(2);
    });

    it('returns zeroes when no entries', async () => {
      mockPrisma.analyticsEntry.findMany.mockResolvedValue([]);
      const result = await service.getDashboardMetrics('brand-1', 7);
      expect(result.totals.impressions).toBe(0);
      expect(result.followerCount).toBe(0);
    });

    it('clamps days to valid range (1–365)', async () => {
      mockPrisma.analyticsEntry.findMany.mockResolvedValue([]);
      const result = await service.getDashboardMetrics('brand-1', 0);
      expect(result.period.days).toBe(1);

      const result2 = await service.getDashboardMetrics('brand-1', 9999);
      expect(result2.period.days).toBe(365);
    });
  });

  // ── getTopContent ─────────────────────────────────────────────────────────

  describe('getTopContent', () => {
    it('returns top published content ordered by viral score', async () => {
      const contents = [{ id: 'c1', finalText: 'Top post', viralScore: 92, analytics: [] }];
      mockPrisma.content.findMany.mockResolvedValue(contents);

      const result = await service.getTopContent('brand-1', 5);
      expect(result).toEqual(contents);
      expect(mockPrisma.content.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { brandId: 'brand-1', status: 'PUBLISHED' },
          orderBy: { viralScore: 'desc' },
        }),
      );
    });

    it('clamps limit to max 50', async () => {
      mockPrisma.content.findMany.mockResolvedValue([]);
      await service.getTopContent('brand-1', 500);
      expect(mockPrisma.content.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ take: 50 }),
      );
    });
  });

  // ── syncFromX ─────────────────────────────────────────────────────────────

  describe('syncFromX', () => {
    it('returns no_x_account when no X account is connected', async () => {
      mockPrisma.xAccount.findFirst.mockResolvedValue(null);
      const result = await service.syncFromX('brand-1');
      expect(result).toEqual({ synced: 0, reason: 'no_x_account' });
    });

    it('upserts analytics entry and returns follower count on success', async () => {
      mockPrisma.xAccount.findFirst.mockResolvedValue({
        xUserId: 'x-user-1',
        accessTokenEnc: 'enc-token',
      });
      mockedAxios.get = jest.fn().mockResolvedValue({
        data: { data: { public_metrics: { followers_count: 1200 } } },
      });
      mockPrisma.analyticsEntry.findFirst.mockResolvedValue(null);
      mockPrisma.analyticsEntry.create.mockResolvedValue({});

      const result = await service.syncFromX('brand-1');
      expect(result.synced).toBe(1);
      expect(result.followerCount).toBe(1200);
    });

    it('returns api_error gracefully on X API failure', async () => {
      mockPrisma.xAccount.findFirst.mockResolvedValue({
        xUserId: 'x-user-1',
        accessTokenEnc: 'enc-token',
      });
      mockedAxios.get = jest.fn().mockRejectedValue(new Error('429 Rate limited'));

      const result = await service.syncFromX('brand-1');
      expect(result).toEqual({ synced: 0, reason: 'api_error' });
    });
  });

  // ── upsertContentMetrics ──────────────────────────────────────────────────

  describe('upsertContentMetrics', () => {
    const metrics = { impressions: 500, engagements: 40, likes: 25 };

    it('creates new entry when none exists', async () => {
      mockPrisma.analyticsEntry.findFirst.mockResolvedValue(null);
      mockPrisma.analyticsEntry.create.mockResolvedValue({ id: 'ae1' });

      await service.upsertContentMetrics('brand-1', 'c1', new Date(), metrics);
      expect(mockPrisma.analyticsEntry.create).toHaveBeenCalled();
    });

    it('updates existing entry', async () => {
      mockPrisma.analyticsEntry.findFirst.mockResolvedValue({ id: 'ae1' });
      mockPrisma.analyticsEntry.update.mockResolvedValue({});

      await service.upsertContentMetrics('brand-1', 'c1', new Date(), metrics);
      expect(mockPrisma.analyticsEntry.update).toHaveBeenCalledWith(
        expect.objectContaining({ where: { id: 'ae1' } }),
      );
    });
  });
});
