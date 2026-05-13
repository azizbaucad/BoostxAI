import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from '../auth.service';
import { PrismaService } from '../../../prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { EncryptionService } from '../../../common/services/encryption.service';
import { MailService } from '../../mail/mail.service';
import { PostHogService } from '../../../monitoring/posthog.service';
import { ConflictException, UnauthorizedException, BadRequestException } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';

const mockPrisma = {
  user: {
    findUnique: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    findUniqueOrThrow: jest.fn(),
  },
  betaInviteCode: { findUnique: jest.fn(), update: jest.fn() },
  organization: { create: jest.fn() },
  session: { create: jest.fn(), findUnique: jest.fn(), delete: jest.fn(), deleteMany: jest.fn() },
  passwordResetToken: {
    findUnique: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    updateMany: jest.fn(),
  },
  emailVerificationToken: {
    findUnique: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    updateMany: jest.fn(),
  },
  $transaction: jest.fn((ops: unknown[]) => Promise.all(ops)),
};

const mockMail = {
  sendWelcome: jest.fn().mockResolvedValue(undefined),
  sendPasswordReset: jest.fn().mockResolvedValue(undefined),
  sendEmailVerification: jest.fn().mockResolvedValue(undefined),
};
const mockPosthog = { capture: jest.fn(), identify: jest.fn() };
const mockJwt = { sign: jest.fn(() => 'mock-access-token') };
const mockConfig = { get: jest.fn(), getOrThrow: jest.fn() };
const mockEncryption = { encrypt: jest.fn(), decrypt: jest.fn() };

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: JwtService, useValue: mockJwt },
        { provide: ConfigService, useValue: mockConfig },
        { provide: EncryptionService, useValue: mockEncryption },
        { provide: MailService, useValue: mockMail },
        { provide: PostHogService, useValue: mockPosthog },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  describe('register', () => {
    const dto = { email: 'user@test.com', password: 'Password1!', name: 'Test User' };

    it('creates a new user and returns tokens', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);
      mockPrisma.user.create.mockResolvedValue({ id: 'user-1', email: dto.email, name: dto.name });
      mockPrisma.organization.create.mockResolvedValue({ id: 'org-1' });
      mockPrisma.session.create.mockResolvedValue({});
      mockPrisma.emailVerificationToken.updateMany.mockResolvedValue({ count: 0 });
      mockPrisma.emailVerificationToken.create.mockResolvedValue({ token: 'verify-token' });
      mockPrisma.user.findUniqueOrThrow.mockResolvedValue({ email: dto.email, emailVerified: false });

      const result = await service.register(dto);

      expect(result).toHaveProperty('accessToken');
      expect(mockPosthog.capture).toHaveBeenCalledWith('user_registered', expect.objectContaining({ userId: 'user-1' }));
    });

    it('throws ConflictException if email already exists', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({ id: 'existing', email: dto.email });
      await expect(service.register(dto)).rejects.toThrow(ConflictException);
    });

    it('throws BadRequestException for invalid betaInviteCode', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);
      mockPrisma.betaInviteCode.findUnique.mockResolvedValue(null);

      await expect(service.register({ ...dto, betaInviteCode: 'bad-code' }))
        .rejects.toThrow(BadRequestException);
    });

    it('throws BadRequestException for expired betaInviteCode', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);
      mockPrisma.betaInviteCode.findUnique.mockResolvedValue({
        usedAt: null,
        expiresAt: new Date(Date.now() - 1000),
      });

      await expect(service.register({ ...dto, betaInviteCode: 'expired-code' }))
        .rejects.toThrow(BadRequestException);
    });
  });

  describe('login', () => {
    const dto = { email: 'user@test.com', password: 'Password1!' };

    it('returns tokens for valid credentials', async () => {
      const hash = await bcrypt.hash(dto.password, 10);
      mockPrisma.user.findUnique.mockResolvedValue({ id: 'user-1', email: dto.email, passwordHash: hash });
      mockPrisma.user.update.mockResolvedValue({});
      mockPrisma.session.create.mockResolvedValue({});

      const result = await service.login(dto);
      expect(result).toHaveProperty('accessToken');
    });

    it('throws UnauthorizedException for wrong password', async () => {
      const hash = await bcrypt.hash('OtherPassword1!', 10);
      mockPrisma.user.findUnique.mockResolvedValue({ id: 'user-1', email: dto.email, passwordHash: hash });

      await expect(service.login(dto)).rejects.toThrow(UnauthorizedException);
    });

    it('throws UnauthorizedException for non-existent user', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);
      await expect(service.login(dto)).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('forgotPassword', () => {
    it('is silent for non-existent email (does not leak)', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);
      await expect(service.forgotPassword('unknown@test.com')).resolves.toBeUndefined();
      expect(mockMail.sendPasswordReset).not.toHaveBeenCalled();
    });

    it('creates token and sends email for valid user', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({ id: 'user-1', email: 'user@test.com' });
      mockPrisma.passwordResetToken.updateMany.mockResolvedValue({ count: 0 });
      mockPrisma.passwordResetToken.create.mockResolvedValue({ token: 'reset-token-xyz' });
      mockMail.sendPasswordReset.mockResolvedValue(undefined);

      await service.forgotPassword('user@test.com');

      expect(mockPrisma.passwordResetToken.create).toHaveBeenCalled();
      expect(mockMail.sendPasswordReset).toHaveBeenCalledWith('user@test.com', 'reset-token-xyz');
    });
  });

  describe('resetPassword', () => {
    it('throws BadRequestException for invalid token', async () => {
      mockPrisma.passwordResetToken.findUnique.mockResolvedValue(null);
      await expect(service.resetPassword('bad-token', 'NewPassword1!')).rejects.toThrow(BadRequestException);
    });

    it('throws BadRequestException for used token', async () => {
      mockPrisma.passwordResetToken.findUnique.mockResolvedValue({
        usedAt: new Date(),
        expiresAt: new Date(Date.now() + 3600000),
        userId: 'user-1',
      });
      await expect(service.resetPassword('used-token', 'NewPassword1!')).rejects.toThrow(BadRequestException);
    });

    it('updates password and invalidates sessions for valid token', async () => {
      mockPrisma.passwordResetToken.findUnique.mockResolvedValue({
        usedAt: null,
        expiresAt: new Date(Date.now() + 3600000),
        userId: 'user-1',
      });
      mockPrisma.user.update.mockResolvedValue({});
      mockPrisma.passwordResetToken.update.mockResolvedValue({});
      mockPrisma.session.deleteMany.mockResolvedValue({});

      await expect(service.resetPassword('valid-token', 'NewPassword1!')).resolves.toBeUndefined();
      expect(mockPrisma.session.deleteMany).toHaveBeenCalledWith({ where: { userId: 'user-1' } });
    });
  });

  describe('verifyEmail', () => {
    it('throws BadRequestException for invalid token', async () => {
      mockPrisma.emailVerificationToken.findUnique.mockResolvedValue(null);
      await expect(service.verifyEmail('bad-token')).rejects.toThrow(BadRequestException);
    });

    it('marks user as verified for valid token', async () => {
      mockPrisma.emailVerificationToken.findUnique.mockResolvedValue({
        usedAt: null,
        expiresAt: new Date(Date.now() + 86400000),
        userId: 'user-1',
      });
      mockPrisma.user.update.mockResolvedValue({});
      mockPrisma.emailVerificationToken.update.mockResolvedValue({});

      await expect(service.verifyEmail('valid-token')).resolves.toBeUndefined();
      expect(mockPrisma.user.update).toHaveBeenCalledWith({
        where: { id: 'user-1' },
        data: { emailVerified: true },
      });
    });
  });

  describe('refreshTokens', () => {
    it('throws UnauthorizedException for expired session', async () => {
      mockPrisma.session.findUnique.mockResolvedValue({
        expiresAt: new Date(Date.now() - 1000),
        userId: 'user-1',
      });
      await expect(service.refreshTokens('old-token')).rejects.toThrow(UnauthorizedException);
    });
  });
});
