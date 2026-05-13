import { Test, TestingModule } from '@nestjs/testing';
import { ContentService } from '../content.service';
import { PrismaService } from '../../../prisma/prisma.service';
import { BrandService } from '../../brand/brand.service';
import { ViralScoreService } from '../../viral-score/viral-score.service';
import { BrandSafetyService } from '../../../ai/brand-safety/brand-safety.service';
import { PostHogService } from '../../../monitoring/posthog.service';
import { ConfigService } from '@nestjs/config';
import { getQueueToken } from '@nestjs/bull';
import { NotFoundException } from '@nestjs/common';
import { QUEUE_CONTENT_GENERATION } from '../../../queue/queue.constants';

// Mock Anthropic SDK — never call the real API in tests
jest.mock('@anthropic-ai/sdk', () => {
  return jest.fn().mockImplementation(() => ({
    messages: { stream: jest.fn() },
  }));
});

const mockPrisma = {
  content: {
    findMany: jest.fn(),
    findFirst: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
  },
  scheduledPost: {
    findUnique: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
  },
  organization: { update: jest.fn() },
  creditLedger: { create: jest.fn() },
};

const mockBrandService = {
  getBrandForContent: jest.fn(),
};

const mockViralScore = {
  calculateAndSave: jest.fn(),
};

const mockBrandSafety = {
  check: jest.fn(),
};

const mockPosthog = { capture: jest.fn() };
const mockConfig = { get: jest.fn() };
const mockQueue = {
  add: jest.fn().mockResolvedValue({ id: 'job-1' }),
};

describe('ContentService', () => {
  let service: ContentService;

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ContentService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: BrandService, useValue: mockBrandService },
        { provide: ViralScoreService, useValue: mockViralScore },
        { provide: BrandSafetyService, useValue: mockBrandSafety },
        { provide: PostHogService, useValue: mockPosthog },
        { provide: ConfigService, useValue: mockConfig },
        { provide: getQueueToken('content-generation'), useValue: mockQueue },
      ],
    }).compile();

    service = module.get<ContentService>(ContentService);
  });

  // ── getContents ───────────────────────────────────────────────────────────

  describe('getContents', () => {
    it('returns contents for brand without status filter', async () => {
      const contents = [{ id: 'c1', status: 'READY', finalText: 'Hello' }];
      mockPrisma.content.findMany.mockResolvedValue(contents);

      const result = await service.getContents('brand-1');
      expect(result).toEqual(contents);
      expect(mockPrisma.content.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ where: { brandId: 'brand-1' } }),
      );
    });

    it('filters by status when provided', async () => {
      mockPrisma.content.findMany.mockResolvedValue([]);
      await service.getContents('brand-1', 'DRAFT');
      expect(mockPrisma.content.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ where: { brandId: 'brand-1', status: 'DRAFT' } }),
      );
    });
  });

  // ── getContent ────────────────────────────────────────────────────────────

  describe('getContent', () => {
    it('returns content with viral scores', async () => {
      const content = { id: 'c1', viralScores: [], scheduledPost: null };
      mockPrisma.content.findFirst.mockResolvedValue(content);

      const result = await service.getContent('c1', 'brand-1');
      expect(result).toEqual(content);
    });

    it('throws NotFoundException for unknown content', async () => {
      mockPrisma.content.findFirst.mockResolvedValue(null);
      await expect(service.getContent('bad-id', 'brand-1')).rejects.toThrow(NotFoundException);
    });
  });

  // ── schedulePost ──────────────────────────────────────────────────────────

  describe('schedulePost', () => {
    const futureDate = new Date(Date.now() + 3_600_000); // 1h from now

    beforeEach(() => {
      mockPrisma.content.findFirst.mockResolvedValue({ id: 'c1', brandId: 'brand-1', viralScores: [], scheduledPost: null });
      mockPrisma.scheduledPost.findUnique.mockResolvedValue(null);
      mockPrisma.scheduledPost.create.mockResolvedValue({ id: 'sp1', contentId: 'c1' });
      mockPrisma.scheduledPost.update.mockResolvedValue({});
    });

    it('creates scheduled post and enqueues BullMQ job', async () => {
      const result = await service.schedulePost('c1', 'brand-1', futureDate);
      expect(result).toHaveProperty('id', 'sp1');
      expect(mockQueue.add).toHaveBeenCalledWith(
        'publish',
        { contentId: 'c1', brandId: 'brand-1' },
        expect.any(Object),
      );
    });

    it('updates existing scheduled post instead of creating a duplicate', async () => {
      mockPrisma.scheduledPost.findUnique.mockResolvedValue({ contentId: 'c1', id: 'sp-existing' });
      mockPrisma.scheduledPost.update.mockResolvedValue({ contentId: 'c1', scheduledAt: futureDate });

      const result = await service.schedulePost('c1', 'brand-1', futureDate);
      expect(mockPrisma.scheduledPost.create).not.toHaveBeenCalled();
      expect(result).toHaveProperty('contentId', 'c1');
    });
  });

  // ── deleteContent ─────────────────────────────────────────────────────────

  describe('deleteContent', () => {
    it('soft-archives content (status = ARCHIVED)', async () => {
      mockPrisma.content.findFirst.mockResolvedValue({ id: 'c1', viralScores: [], scheduledPost: null });
      mockPrisma.content.update.mockResolvedValue({});

      const result = await service.deleteContent('c1', 'brand-1');
      expect(result).toEqual({ success: true });
      expect(mockPrisma.content.update).toHaveBeenCalledWith({
        where: { id: 'c1' },
        data: { status: 'ARCHIVED' },
      });
    });
  });

  // ── getCalendar ───────────────────────────────────────────────────────────

  describe('getCalendar', () => {
    it('returns contents grouped by date', async () => {
      const from = new Date('2025-06-01');
      const to = new Date('2025-06-30');
      const scheduledAt = new Date('2025-06-15T10:00:00Z');
      mockPrisma.content.findMany.mockResolvedValue([
        { id: 'c1', scheduledAt, status: 'SCHEDULED', finalText: 'Post 1', publishedAt: null, xPostUrl: null, viralScore: 72 },
      ]);

      const result = await service.getCalendar('brand-1', from, to);
      expect(result.days).toHaveProperty('2025-06-15');
      expect(result.days['2025-06-15']).toHaveLength(1);
    });
  });

  // ── bulkSchedule ──────────────────────────────────────────────────────────

  describe('bulkSchedule', () => {
    it('rejects items with past dates', async () => {
      const dto = {
        items: [{ text: 'Old post', scheduledAt: new Date(Date.now() - 1000).toISOString() }],
      };
      const result = await service.bulkSchedule('brand-1', dto as never);
      expect(result.failed).toBe(1);
      expect(result.results[0].error).toMatch(/future/);
    });

    it('creates content and schedules for future items', async () => {
      const futureAt = new Date(Date.now() + 3_600_000).toISOString();
      mockPrisma.content.create.mockResolvedValue({ id: 'c1', brandId: 'brand-1' });
      mockPrisma.scheduledPost.create.mockResolvedValue({});
      mockPrisma.scheduledPost.update.mockResolvedValue({});

      const dto = { items: [{ text: 'Future post', scheduledAt: futureAt }] };
      const result = await service.bulkSchedule('brand-1', dto as never);
      expect(result.succeeded).toBe(1);
      expect(result.failed).toBe(0);
    });
  });
});
