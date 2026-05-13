import { Injectable, BadRequestException, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { UserRole } from '@prisma/client';
import { nanoid } from 'nanoid';

@Injectable()
export class TeamService {
  constructor(private readonly prisma: PrismaService) {}

  async getMembers(organizationId: string) {
    return this.prisma.organizationMember.findMany({
      where: { organizationId },
      include: {
        user: { select: { id: true, name: true, email: true, avatarUrl: true, lastLoginAt: true } },
      },
      orderBy: { joinedAt: 'asc' },
    });
  }

  async createInviteCode(organizationId: string, createdById: string, dto: {
    email?: string;
    role?: UserRole;
  }): Promise<{ code: string; inviteUrl: string }> {
    const org = await this.prisma.organization.findUniqueOrThrow({
      where: { id: organizationId },
      select: { plan: true },
    });

    // Check member limit (basic quota enforcement)
    const memberCount = await this.prisma.organizationMember.count({ where: { organizationId } });
    const limits: Record<string, number> = { FREE: 1, STARTER: 3, PRO: 10, ENTERPRISE: 999 };
    const maxMembers = limits[org.plan] ?? 1;
    if (memberCount >= maxMembers) {
      throw new ForbiddenException(`Your plan allows up to ${maxMembers} members. Upgrade to add more.`);
    }

    const code = nanoid(16);
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

    await this.prisma.inviteCode.create({
      data: {
        code,
        organizationId,
        createdById,
        email: dto.email,
        role: dto.role ?? UserRole.EDITOR,
        expiresAt,
      },
    });

    const inviteUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/invite/${code}`;
    return { code, inviteUrl };
  }

  async acceptInvite(code: string, userId: string): Promise<void> {
    const invite = await this.prisma.inviteCode.findUnique({ where: { code } });
    if (!invite) throw new NotFoundException('Invite code not found');
    if (invite.usedAt) throw new BadRequestException('Invite code already used');
    if (invite.expiresAt < new Date()) throw new BadRequestException('Invite code expired');

    // Check email restriction
    const user = await this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
      select: { email: true },
    });
    if (invite.email && invite.email.toLowerCase() !== user.email.toLowerCase()) {
      throw new ForbiddenException('This invite is for a different email address');
    }

    // Check not already a member
    const existing = await this.prisma.organizationMember.findUnique({
      where: { organizationId_userId: { organizationId: invite.organizationId, userId } },
    });
    if (existing) throw new BadRequestException('Already a member of this organization');

    await this.prisma.$transaction([
      this.prisma.organizationMember.create({
        data: { organizationId: invite.organizationId, userId, role: invite.role },
      }),
      this.prisma.inviteCode.update({
        where: { code },
        data: { usedAt: new Date(), usedById: userId },
      }),
    ]);
  }

  async removeMember(organizationId: string, targetUserId: string, requesterId: string): Promise<void> {
    const requester = await this.prisma.organizationMember.findUnique({
      where: { organizationId_userId: { organizationId, userId: requesterId } },
    });

    if (!requester || (requester.role !== UserRole.OWNER && requester.role !== UserRole.ADMIN)) {
      throw new ForbiddenException('Only OWNER or ADMIN can remove members');
    }

    const target = await this.prisma.organizationMember.findUniqueOrThrow({
      where: { organizationId_userId: { organizationId, userId: targetUserId } },
    });

    if (target.role === UserRole.OWNER) {
      throw new ForbiddenException('Cannot remove the organization owner');
    }

    await this.prisma.organizationMember.delete({
      where: { organizationId_userId: { organizationId, userId: targetUserId } },
    });
  }

  async updateRole(organizationId: string, targetUserId: string, role: UserRole, requesterId: string): Promise<void> {
    const requester = await this.prisma.organizationMember.findUnique({
      where: { organizationId_userId: { organizationId, userId: requesterId } },
    });

    if (!requester || requester.role !== UserRole.OWNER) {
      throw new ForbiddenException('Only OWNER can change member roles');
    }

    if (role === UserRole.OWNER) throw new ForbiddenException('Cannot assign OWNER role');

    await this.prisma.organizationMember.update({
      where: { organizationId_userId: { organizationId, userId: targetUserId } },
      data: { role },
    });
  }

  async listInviteCodes(organizationId: string) {
    return this.prisma.inviteCode.findMany({
      where: { organizationId, usedAt: null, expiresAt: { gt: new Date() } },
      include: { createdBy: { select: { name: true, email: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }
}
