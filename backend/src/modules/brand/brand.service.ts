import { Injectable, NotFoundException, ForbiddenException } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";
import type { CreateBrandDto } from "./dto/create-brand.dto";
import type { UpdateBrandVoiceDto } from "./dto/update-brand-voice.dto";

@Injectable()
export class BrandService {
  constructor(private readonly prisma: PrismaService) {}

  async getBrands(organizationId: string) {
    return this.prisma.brand.findMany({
      where: { organizationId, isActive: true },
      include: { brandVoice: true, xAccount: { select: { xUsername: true, xAvatarUrl: true } } },
      orderBy: { createdAt: "asc" },
    });
  }

  async createBrand(organizationId: string, dto: CreateBrandDto) {
    const org = await this.prisma.organization.findUnique({
      where: { id: organizationId },
      select: { id: true, plan: true, _count: { select: { brands: true } } },
    });
    if (!org) throw new NotFoundException("Organization not found");

    const limit = org.plan === "FREE" ? 1 : org.plan === "STARTER" ? 3 : 99;
    if (org._count.brands >= limit) {
      throw new ForbiddenException(`Plan limit reached: max ${limit} brands for ${org.plan}`);
    }

    return this.prisma.brand.create({
      data: {
        organizationId,
        name: dto.name,
        handle: dto.handle,
        industry: dto.industry,
        logoUrl: dto.logoUrl,
        colorPrimary: dto.colorPrimary,
      },
      include: { brandVoice: true },
    });
  }

  async getBrand(brandId: string, organizationId: string) {
    const brand = await this.prisma.brand.findFirst({
      where: { id: brandId, organizationId },
      include: {
        brandVoice: true,
        xAccount: { select: { xUsername: true, xAvatarUrl: true } },
        _count: { select: { contents: true } },
      },
    });
    if (!brand) throw new NotFoundException("Brand not found");
    return brand;
  }

  async updateBrand(brandId: string, organizationId: string, dto: Partial<CreateBrandDto>) {
    await this.assertBrandAccess(brandId, organizationId);
    return this.prisma.brand.update({
      where: { id: brandId },
      data: dto,
      include: { brandVoice: true },
    });
  }

  async deleteBrand(brandId: string, organizationId: string) {
    await this.assertBrandAccess(brandId, organizationId);
    await this.prisma.brand.update({
      where: { id: brandId },
      data: { isActive: false },
    });
    return { success: true };
  }

  async upsertBrandVoice(brandId: string, organizationId: string, dto: UpdateBrandVoiceDto) {
    await this.assertBrandAccess(brandId, organizationId);
    return this.prisma.brandVoice.upsert({
      where: { brandId },
      create: { brandId, ...dto },
      update: dto,
    });
  }

  async getBrandVoice(brandId: string, organizationId: string) {
    await this.assertBrandAccess(brandId, organizationId);
    return this.prisma.brandVoice.findUnique({ where: { brandId } });
  }

  private async assertBrandAccess(brandId: string, organizationId: string) {
    const brand = await this.prisma.brand.findFirst({
      where: { id: brandId, organizationId },
    });
    if (!brand) throw new NotFoundException("Brand not found or access denied");
    return brand;
  }

  async getBrandForContent(brandId: string): Promise<{ brandVoice: { systemPrompt: string | null; tone: string; personality: string[]; keywords: string[]; forbidden: string[]; language: string } | null } & { name: string; industry: string | null }> {
    const brand = await this.prisma.brand.findUnique({
      where: { id: brandId },
      select: { name: true, industry: true, brandVoice: true },
    });
    if (!brand) throw new NotFoundException("Brand not found");
    return brand;
  }
}
