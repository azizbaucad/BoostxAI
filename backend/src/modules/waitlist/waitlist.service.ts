import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { MailService } from '../mail/mail.service';
import { WaitlistStatus } from '@prisma/client';
import { nanoid } from 'nanoid';

@Injectable()
export class WaitlistService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly mail: MailService,
  ) {}

  async join(dto: {
    email: string;
    firstName?: string;
    lastName?: string;
    company?: string;
    useCase?: string;
    referralCode?: string;
  }) {
    const existing = await this.prisma.waitlist.findUnique({ where: { email: dto.email } });
    if (existing) {
      if (existing.status === WaitlistStatus.REGISTERED) {
        throw new ConflictException('Email already registered');
      }
      return { position: existing.position, status: existing.status, alreadyJoined: true };
    }

    const count = await this.prisma.waitlist.count();
    const entry = await this.prisma.waitlist.create({
      data: { ...dto, position: count + 1 },
      select: { id: true, position: true, status: true },
    });

    return { ...entry, alreadyJoined: false };
  }

  async getStats() {
    const [total, invited, registered] = await Promise.all([
      this.prisma.waitlist.count(),
      this.prisma.waitlist.count({ where: { status: WaitlistStatus.INVITED } }),
      this.prisma.waitlist.count({ where: { status: WaitlistStatus.REGISTERED } }),
    ]);
    return { total, invited, registered, pending: total - invited - registered };
  }

  async listPending(limit = 50, offset = 0) {
    return this.prisma.waitlist.findMany({
      where: { status: WaitlistStatus.PENDING },
      orderBy: { position: 'asc' },
      take: limit,
      skip: offset,
    });
  }

  async invite(waitlistId: string): Promise<string> {
    const entry = await this.prisma.waitlist.findUniqueOrThrow({ where: { id: waitlistId } });

    const code = nanoid(12);
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

    await this.prisma.$transaction([
      this.prisma.betaInviteCode.create({
        data: { code, email: entry.email, waitlistId, expiresAt },
      }),
      this.prisma.waitlist.update({
        where: { id: waitlistId },
        data: { status: WaitlistStatus.INVITED, invitedAt: new Date() },
      }),
    ]);

    this.mail.sendBetaInvite(entry.email, code).catch(() => undefined);
    return code;
  }

  async validateInviteCode(code: string): Promise<{ valid: boolean; email?: string }> {
    const invite = await this.prisma.betaInviteCode.findUnique({ where: { code } });
    if (!invite) return { valid: false };
    if (invite.usedAt) return { valid: false };
    if (invite.expiresAt < new Date()) return { valid: false };
    return { valid: true, email: invite.email ?? undefined };
  }

  async consumeInviteCode(code: string, userEmail: string): Promise<void> {
    const invite = await this.prisma.betaInviteCode.findUniqueOrThrow({ where: { code } });

    await this.prisma.$transaction([
      this.prisma.betaInviteCode.update({
        where: { code },
        data: { usedAt: new Date(), usedByEmail: userEmail },
      }),
      ...(invite.waitlistId
        ? [
            this.prisma.waitlist.update({
              where: { id: invite.waitlistId },
              data: { status: WaitlistStatus.REGISTERED, registeredAt: new Date() },
            }),
          ]
        : []),
    ]);
  }

  async bulkInvite(count: number): Promise<string[]> {
    const pending = await this.listPending(count);
    const codes: string[] = [];
    for (const entry of pending) {
      const code = await this.invite(entry.id);
      codes.push(code);
    }
    return codes;
  }
}
