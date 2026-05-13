import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateOrgXAccountDto } from './dto/x-account.dto';

@Injectable()
export class XAccountsService {
  constructor(private readonly prisma: PrismaService) {}

  async list(organizationId: string) {
    return this.prisma.orgXAccount.findMany({
      where: { organizationId },
      orderBy: [{ isDefault: 'desc' }, { connectedAt: 'asc' }],
      select: {
        id: true,
        xAccountId: true,
        xUsername: true,
        xDisplayName: true,
        xAvatarUrl: true,
        label: true,
        isDefault: true,
        scope: true,
        tokenExpiresAt: true,
        connectedAt: true,
      },
    });
  }

  async create(organizationId: string, dto: CreateOrgXAccountDto) {
    const existing = await this.prisma.orgXAccount.findUnique({
      where: { organizationId_xAccountId: { organizationId, xAccountId: dto.xAccountId } },
    });
    if (existing) throw new ConflictException('X account already connected to this organization');

    if (dto.isDefault) {
      await this.prisma.orgXAccount.updateMany({
        where: { organizationId, isDefault: true },
        data: { isDefault: false },
      });
    }

    return this.prisma.orgXAccount.create({
      data: {
        organizationId,
        xAccountId: dto.xAccountId,
        xUsername: dto.xUsername,
        xDisplayName: dto.xDisplayName,
        xAvatarUrl: dto.xAvatarUrl,
        label: dto.label,
        isDefault: dto.isDefault ?? false,
        accessTokenEnc: dto.accessTokenEnc,
        refreshTokenEnc: dto.refreshTokenEnc,
        tokenExpiresAt: dto.tokenExpiresAt ? new Date(dto.tokenExpiresAt) : undefined,
        scope: dto.scope ?? [],
      },
      select: {
        id: true,
        xAccountId: true,
        xUsername: true,
        xDisplayName: true,
        xAvatarUrl: true,
        label: true,
        isDefault: true,
        scope: true,
        tokenExpiresAt: true,
        connectedAt: true,
      },
    });
  }

  async setDefault(organizationId: string, id: string) {
    const account = await this.prisma.orgXAccount.findFirst({ where: { id, organizationId } });
    if (!account) throw new NotFoundException('X account not found');

    await this.prisma.$transaction([
      this.prisma.orgXAccount.updateMany({ where: { organizationId, isDefault: true }, data: { isDefault: false } }),
      this.prisma.orgXAccount.update({ where: { id }, data: { isDefault: true } }),
    ]);

    return { success: true };
  }

  async remove(organizationId: string, id: string) {
    const account = await this.prisma.orgXAccount.findFirst({ where: { id, organizationId } });
    if (!account) throw new NotFoundException('X account not found');

    await this.prisma.orgXAccount.delete({ where: { id } });

    // If deleted was the default, promote oldest remaining account
    if (account.isDefault) {
      const next = await this.prisma.orgXAccount.findFirst({
        where: { organizationId },
        orderBy: { connectedAt: 'asc' },
      });
      if (next) {
        await this.prisma.orgXAccount.update({ where: { id: next.id }, data: { isDefault: true } });
      }
    }

    return { success: true };
  }
}
