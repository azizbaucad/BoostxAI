import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

const REFERRAL_REWARD_CREDITS = 100; // Credits granted to referrer on conversion

@Injectable()
export class ReferralService {
  constructor(private readonly prisma: PrismaService) {}

  async getOrCreateCode(userId: string): Promise<{ code: string; stats: { pending: number; converted: number; totalCreditsEarned: number } }> {
    let referral = await this.prisma.referral.findFirst({
      where: { referrerId: userId, referredId: null },
    });

    if (!referral) {
      referral = await this.prisma.referral.create({
        data: { referrerId: userId },
      });
    }

    const stats = await this.getStats(userId);
    return { code: referral.code, stats };
  }

  async getStats(userId: string) {
    const referrals = await this.prisma.referral.findMany({
      where: { referrerId: userId },
    });

    return {
      pending: referrals.filter((r) => r.status === 'PENDING').length,
      converted: referrals.filter((r) => r.status === 'CONVERTED' || r.status === 'REWARDED').length,
      totalCreditsEarned: referrals
        .filter((r) => r.status === 'REWARDED')
        .reduce((acc, r) => acc + r.reward, 0),
    };
  }

  async applyReferralCode(code: string, newUserId: string): Promise<void> {
    const referral = await this.prisma.referral.findUnique({ where: { code } });
    if (!referral) return; // Silently ignore invalid codes

    if (referral.referrerId === newUserId) return; // Can't refer yourself
    if (referral.status !== 'PENDING') return; // Already used

    await this.prisma.referral.update({
      where: { code },
      data: { referredId: newUserId, status: 'CONVERTED', convertedAt: new Date() },
    });

    // Grant reward credits to referrer
    await this.rewardReferrer(referral.referrerId, referral.id);
  }

  private async rewardReferrer(referrerId: string, referralId: string): Promise<void> {
    const user = await this.prisma.user.findUnique({
      where: { id: referrerId },
      include: { memberships: { where: { role: 'OWNER' }, include: { organization: true }, take: 1 } },
    });

    const orgId = user?.memberships[0]?.organization.id;
    if (!orgId) return;

    await this.prisma.$transaction(async (tx) => {
      const updated = await tx.organization.update({
        where: { id: orgId },
        data: { aiCreditsBalance: { increment: REFERRAL_REWARD_CREDITS } },
        select: { aiCreditsBalance: true },
      });

      await tx.creditLedger.create({
        data: {
          organizationId: orgId,
          operation: 'GRANT',
          amount: REFERRAL_REWARD_CREDITS,
          balanceAfter: updated.aiCreditsBalance,
          description: 'Referral reward — code used by new user',
          metadata: { referralId },
        },
      });

      await tx.referral.update({
        where: { id: referralId },
        data: { status: 'REWARDED', reward: REFERRAL_REWARD_CREDITS, rewardedAt: new Date() },
      });
    });
  }

  async listReferrals(userId: string) {
    return this.prisma.referral.findMany({
      where: { referrerId: userId },
      select: {
        id: true,
        code: true,
        status: true,
        reward: true,
        convertedAt: true,
        rewardedAt: true,
        createdAt: true,
        referred: { select: { name: true, email: true, createdAt: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}
