import { Injectable, UnauthorizedException, ConflictException, BadRequestException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { ConfigService } from "@nestjs/config";
import { PrismaService } from "../../prisma/prisma.service";
import { EncryptionService } from "../../common/services/encryption.service";
import { MailService } from "../mail/mail.service";
import { PostHogService } from "../../monitoring/posthog.service";
import * as bcrypt from "bcryptjs";
import { v4 as uuid } from "uuid";
import type { RegisterDto } from "./dto/register.dto";
import type { LoginDto } from "./dto/login.dto";

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
    private readonly encryption: EncryptionService,
    private readonly mail: MailService,
    private readonly posthog: PostHogService,
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (existing) throw new ConflictException("Email already in use");

    if (dto.betaInviteCode) {
      const invite = await this.prisma.betaInviteCode.findUnique({
        where: { code: dto.betaInviteCode },
      });
      if (!invite || invite.usedAt !== null || (invite.expiresAt && invite.expiresAt < new Date())) {
        throw new BadRequestException("Invalid or expired beta invite code");
      }
    }

    const passwordHash = await bcrypt.hash(dto.password, 12);
    const user = await this.prisma.user.create({
      data: {
        email: dto.email,
        name: dto.name,
        passwordHash,
      },
    });

    if (dto.betaInviteCode) {
      await this.prisma.betaInviteCode.update({
        where: { code: dto.betaInviteCode },
        data: { usedAt: new Date(), usedByEmail: dto.email },
      });
    }

    // Create personal org
    await this.prisma.organization.create({
      data: {
        name: dto.organizationName ?? `${dto.name ?? dto.email}'s workspace`,
        slug: `${user.id.slice(0, 8)}-workspace`,
        members: {
          create: { userId: user.id, role: "OWNER" },
        },
      },
    });

    const tokens = await this.issueTokens(user.id, user.email);

    // Fire-and-forget — never block registration on email failure
    this.mail.sendWelcome(user.email, user.name ?? undefined).catch(() => undefined);
    this.sendVerificationEmail(user.id).catch(() => undefined);

    this.posthog.capture('user_registered', {
      userId: user.id,
      source: 'email',
      hasBetaCode: !!dto.betaInviteCode,
    });
    this.posthog.identify(user.id, { email: user.email, name: user.name, plan: 'FREE' });

    return tokens;
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (!user || !user.passwordHash) throw new UnauthorizedException("Invalid credentials");

    const valid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!valid) throw new UnauthorizedException("Invalid credentials");

    await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    return this.issueTokens(user.id, user.email);
  }

  async refreshTokens(refreshToken: string) {
    const session = await this.prisma.session.findUnique({ where: { refreshToken } });
    if (!session || session.expiresAt < new Date()) {
      throw new UnauthorizedException("Invalid or expired refresh token");
    }

    const user = await this.prisma.user.findUnique({ where: { id: session.userId } });
    if (!user) throw new UnauthorizedException();

    // Rotate refresh token
    await this.prisma.session.delete({ where: { id: session.id } });
    return this.issueTokens(user.id, user.email);
  }

  async logout(refreshToken: string) {
    await this.prisma.session.deleteMany({ where: { refreshToken } });
  }

  async handleXCallback(profile: {
    xUserId: string;
    xUsername: string;
    xName?: string;
    xAvatarUrl?: string;
    accessToken: string;
    refreshToken?: string;
    scope?: string[];
  }) {
    let xAccount = await this.prisma.xAccount.findUnique({
      where: { xUserId: profile.xUserId },
      include: { user: true },
    });

    if (!xAccount) {
      const user = await this.prisma.user.create({
        data: {
          email: `x_${profile.xUserId}@boostxai.internal`,
          name: profile.xName ?? profile.xUsername,
          avatarUrl: profile.xAvatarUrl,
        },
      });

      xAccount = await this.prisma.xAccount.create({
        data: {
          userId: user.id,
          xUserId: profile.xUserId,
          xUsername: profile.xUsername,
          xName: profile.xName,
          xAvatarUrl: profile.xAvatarUrl,
          accessTokenEnc: this.encryption.encrypt(profile.accessToken),
          refreshTokenEnc: profile.refreshToken ? this.encryption.encrypt(profile.refreshToken) : null,
          scope: profile.scope ?? [],
        },
        include: { user: true },
      });
    } else {
      await this.prisma.xAccount.update({
        where: { id: xAccount.id },
        data: {
          accessTokenEnc: this.encryption.encrypt(profile.accessToken),
          refreshTokenEnc: profile.refreshToken ? this.encryption.encrypt(profile.refreshToken) : null,
          xName: profile.xName,
          xAvatarUrl: profile.xAvatarUrl,
          updatedAt: new Date(),
        },
      });
    }

    return this.issueTokens(xAccount.userId, xAccount.user.email);
  }

  private async issueTokens(userId: string, email: string) {
    const payload = { sub: userId, email };
    const accessToken = this.jwt.sign(payload);

    const refreshToken = uuid();
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30);

    await this.prisma.session.create({
      data: { userId, refreshToken, expiresAt },
    });

    return { accessToken, refreshToken, userId };
  }

  // ─── Password Reset ──────────────────────────────────────────────────────────

  async forgotPassword(email: string): Promise<void> {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) return; // Silent — don't leak user existence

    // Invalidate previous tokens for this user
    await this.prisma.passwordResetToken.updateMany({
      where: { userId: user.id, usedAt: null },
      data: { usedAt: new Date() }, // Expire them
    });

    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
    const { token } = await this.prisma.passwordResetToken.create({
      data: { userId: user.id, expiresAt },
      select: { token: true },
    });

    await this.mail.sendPasswordReset(email, token);
  }

  async resetPassword(token: string, newPassword: string): Promise<void> {
    const record = await this.prisma.passwordResetToken.findUnique({ where: { token } });

    if (!record || record.usedAt !== null || record.expiresAt < new Date()) {
      throw new BadRequestException('Invalid or expired reset token');
    }

    const passwordHash = await bcrypt.hash(newPassword, 12);

    await this.prisma.$transaction([
      this.prisma.user.update({
        where: { id: record.userId },
        data: { passwordHash },
      }),
      this.prisma.passwordResetToken.update({
        where: { token },
        data: { usedAt: new Date() },
      }),
      // Invalidate all sessions after password change
      this.prisma.session.deleteMany({ where: { userId: record.userId } }),
    ]);
  }

  // ─── Email Verification ──────────────────────────────────────────────────────

  async sendVerificationEmail(userId: string): Promise<void> {
    const user = await this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
      select: { email: true, emailVerified: true },
    });

    if (user.emailVerified) return; // Already verified

    // Expire previous tokens
    await this.prisma.emailVerificationToken.updateMany({
      where: { userId, usedAt: null },
      data: { usedAt: new Date() },
    });

    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
    const { token } = await this.prisma.emailVerificationToken.create({
      data: { userId, expiresAt },
      select: { token: true },
    });

    await this.mail.sendEmailVerification(user.email, token);
  }

  async verifyEmail(token: string): Promise<void> {
    const record = await this.prisma.emailVerificationToken.findUnique({ where: { token } });

    if (!record || record.usedAt !== null || record.expiresAt < new Date()) {
      throw new BadRequestException('Invalid or expired verification token');
    }

    await this.prisma.$transaction([
      this.prisma.user.update({
        where: { id: record.userId },
        data: { emailVerified: true },
      }),
      this.prisma.emailVerificationToken.update({
        where: { token },
        data: { usedAt: new Date() },
      }),
    ]);
  }

  async getProfile(userId: string) {
    return this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        avatarUrl: true,
        emailVerified: true,
        createdAt: true,
        memberships: {
          select: {
            role: true,
            organization: {
              select: { id: true, name: true, slug: true, plan: true },
            },
          },
        },
        xAccounts: {
          select: { id: true, xUsername: true, xName: true, xAvatarUrl: true },
        },
      },
    });
  }
}
