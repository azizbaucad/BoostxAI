import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { WaitlistService } from '../waitlist/waitlist.service';

@Injectable()
export class AdminService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly waitlist: WaitlistService,
  ) {}

  // ─── Waitlist ──────────────────────────────────────────────────────────────

  async getWaitlist(status?: string, limit = 50, offset = 0) {
    return this.prisma.waitlist.findMany({
      where: status ? { status: status as never } : undefined,
      orderBy: { position: 'asc' },
      take: limit,
      skip: offset,
    });
  }

  async getWaitlistStats() {
    return this.waitlist.getStats();
  }

  async inviteOne(waitlistId: string): Promise<{ code: string }> {
    const code = await this.waitlist.invite(waitlistId);
    return { code };
  }

  async bulkInvite(count: number): Promise<{ invited: number; codes: string[] }> {
    const codes = await this.waitlist.bulkInvite(count);
    return { invited: codes.length, codes };
  }

  // ─── Feature Flags ─────────────────────────────────────────────────────────

  async getFlags() {
    return this.prisma.featureFlag.findMany({ orderBy: { key: 'asc' } });
  }

  async updateFlag(
    key: string,
    updates: { enabled?: boolean; percentage?: number; allowList?: string[] },
  ) {
    return this.prisma.featureFlag.update({
      where: { key },
      data: {
        ...(updates.enabled !== undefined ? { enabled: updates.enabled } : {}),
        ...(updates.percentage !== undefined ? { percentage: updates.percentage } : {}),
        ...(updates.allowList !== undefined ? { allowList: updates.allowList } : {}),
        updatedAt: new Date(),
      },
    });
  }

  // ─── Users ─────────────────────────────────────────────────────────────────

  async getUsers(limit = 50, offset = 0) {
    return this.prisma.user.findMany({
      take: limit,
      skip: offset,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        email: true,
        name: true,
        emailVerified: true,
        createdAt: true,
        lastLoginAt: true,
        memberships: {
          select: {
            role: true,
            organization: { select: { id: true, name: true, plan: true } },
          },
        },
      },
    });
  }

  // ─── Platform Stats ────────────────────────────────────────────────────────

  async getPlatformStats() {
    const [users, organizations, waitlistStats, content, subscriptions] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.organization.count(),
      this.waitlist.getStats(),
      this.prisma.content.count({ where: { status: 'READY' } }),
      this.prisma.subscription.count({ where: { status: 'ACTIVE' } }),
    ]);

    return {
      users,
      organizations,
      waitlist: waitlistStats,
      contentGenerated: content,
      activeSubscriptions: subscriptions,
    };
  }
}
