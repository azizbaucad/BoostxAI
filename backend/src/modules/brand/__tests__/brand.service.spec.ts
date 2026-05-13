import { Test, TestingModule } from '@nestjs/testing';
import { BrandService } from '../brand.service';
import { PrismaService } from '../../../prisma/prisma.service';
import { NotFoundException, ForbiddenException } from '@nestjs/common';

const mockPrisma = {
  brand: {
    findMany: jest.fn(),
    findFirst: jest.fn(),
    findUnique: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
  },
  brandVoice: {
    upsert: jest.fn(),
    findUnique: jest.fn(),
  },
  organization: {
    findUnique: jest.fn(),
  },
};

describe('BrandService', () => {
  let service: BrandService;

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BrandService,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    service = module.get<BrandService>(BrandService);
  });

  // ── getBrands ─────────────────────────────────────────────────────────────

  describe('getBrands', () => {
    it('returns active brands for org', async () => {
      const brands = [{ id: 'b1', name: 'Djamo' }];
      mockPrisma.brand.findMany.mockResolvedValue(brands);

      const result = await service.getBrands('org-1');
      expect(result).toEqual(brands);
      expect(mockPrisma.brand.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ where: { organizationId: 'org-1', isActive: true } }),
      );
    });
  });

  // ── createBrand ───────────────────────────────────────────────────────────

  describe('createBrand', () => {
    const dto = { name: 'Djamo', handle: '@djamo', industry: 'Fintech' };

    it('creates brand when under plan limit (FREE = 1)', async () => {
      mockPrisma.organization.findUnique.mockResolvedValue({
        id: 'org-1',
        plan: 'FREE',
        _count: { brands: 0 },
      });
      mockPrisma.brand.create.mockResolvedValue({ id: 'b1', ...dto });

      const result = await service.createBrand('org-1', dto);
      expect(result).toHaveProperty('id', 'b1');
    });

    it('throws ForbiddenException when FREE limit reached (≥1 brand)', async () => {
      mockPrisma.organization.findUnique.mockResolvedValue({
        id: 'org-1',
        plan: 'FREE',
        _count: { brands: 1 },
      });

      await expect(service.createBrand('org-1', dto)).rejects.toThrow(ForbiddenException);
    });

    it('throws ForbiddenException when STARTER limit reached (≥3 brands)', async () => {
      mockPrisma.organization.findUnique.mockResolvedValue({
        id: 'org-1',
        plan: 'STARTER',
        _count: { brands: 3 },
      });

      await expect(service.createBrand('org-1', dto)).rejects.toThrow(ForbiddenException);
    });

    it('throws NotFoundException when org does not exist', async () => {
      mockPrisma.organization.findUnique.mockResolvedValue(null);
      await expect(service.createBrand('bad-org', dto)).rejects.toThrow(NotFoundException);
    });
  });

  // ── getBrand ──────────────────────────────────────────────────────────────

  describe('getBrand', () => {
    it('returns brand with voice and count', async () => {
      const brand = { id: 'b1', name: 'Djamo', brandVoice: null, _count: { contents: 5 } };
      mockPrisma.brand.findFirst.mockResolvedValue(brand);

      const result = await service.getBrand('b1', 'org-1');
      expect(result).toEqual(brand);
    });

    it('throws NotFoundException for unknown brand', async () => {
      mockPrisma.brand.findFirst.mockResolvedValue(null);
      await expect(service.getBrand('bad-id', 'org-1')).rejects.toThrow(NotFoundException);
    });
  });

  // ── updateBrand ───────────────────────────────────────────────────────────

  describe('updateBrand', () => {
    it('updates brand fields when access is valid', async () => {
      mockPrisma.brand.findFirst.mockResolvedValue({ id: 'b1' });
      mockPrisma.brand.update.mockResolvedValue({ id: 'b1', name: 'Djamo Updated' });

      const result = await service.updateBrand('b1', 'org-1', { name: 'Djamo Updated' });
      expect(result.name).toBe('Djamo Updated');
    });

    it('throws NotFoundException when brand does not belong to org', async () => {
      mockPrisma.brand.findFirst.mockResolvedValue(null);
      await expect(service.updateBrand('b1', 'wrong-org', {})).rejects.toThrow(NotFoundException);
    });
  });

  // ── deleteBrand ───────────────────────────────────────────────────────────

  describe('deleteBrand', () => {
    it('soft-deletes brand (isActive = false)', async () => {
      mockPrisma.brand.findFirst.mockResolvedValue({ id: 'b1' });
      mockPrisma.brand.update.mockResolvedValue({});

      const result = await service.deleteBrand('b1', 'org-1');
      expect(result).toEqual({ success: true });
      expect(mockPrisma.brand.update).toHaveBeenCalledWith({
        where: { id: 'b1' },
        data: { isActive: false },
      });
    });
  });

  // ── upsertBrandVoice ──────────────────────────────────────────────────────

  describe('upsertBrandVoice', () => {
    it('upserts brand voice after access check', async () => {
      mockPrisma.brand.findFirst.mockResolvedValue({ id: 'b1' });
      const voice = { tone: 'bold', language: 'fr', personality: [], keywords: [], forbidden: [] };
      mockPrisma.brandVoice.upsert.mockResolvedValue(voice);

      const result = await service.upsertBrandVoice('b1', 'org-1', voice);
      expect(result).toEqual(voice);
    });
  });

  // ── getBrandForContent ────────────────────────────────────────────────────

  describe('getBrandForContent', () => {
    it('returns brand with voice for content generation', async () => {
      const brand = { name: 'Djamo', industry: 'Fintech', brandVoice: null };
      mockPrisma.brand.findUnique.mockResolvedValue(brand);

      const result = await service.getBrandForContent('b1');
      expect(result).toEqual(brand);
    });

    it('throws NotFoundException when brand not found', async () => {
      mockPrisma.brand.findUnique.mockResolvedValue(null);
      await expect(service.getBrandForContent('bad-id')).rejects.toThrow(NotFoundException);
    });
  });
});
