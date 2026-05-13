import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AuthController } from '../auth.controller';
import { AuthService } from '../auth.service';
import { PrismaService } from '../../../prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { EncryptionService } from '../../../common/services/encryption.service';
import { MailService } from '../../mail/mail.service';
import { PostHogService } from '../../../monitoring/posthog.service';

// Lightweight mocks mirroring existing unit tests
const mockPrisma = {
  user: { findUnique: jest.fn(), findUniqueOrThrow: jest.fn(), update: jest.fn() },
  passwordResetToken: { updateMany: jest.fn(), create: jest.fn(), findUnique: jest.fn(), update: jest.fn() },
  emailVerificationToken: { updateMany: jest.fn(), create: jest.fn(), findUnique: jest.fn(), update: jest.fn() },
  session: { create: jest.fn(), deleteMany: jest.fn(), findUnique: jest.fn() },
  $transaction: jest.fn((ops: unknown[]) => Promise.all(ops)),
};

const mockMail = {
  sendPasswordReset: jest.fn().mockResolvedValue(undefined),
  sendEmailVerification: jest.fn().mockResolvedValue(undefined),
};
const mockPosthog = { capture: jest.fn(), identify: jest.fn() };
const mockJwt = { sign: jest.fn(() => 'mock-access-token') };
const mockConfig = { get: jest.fn() };
const mockEncryption = { encrypt: jest.fn(), decrypt: jest.fn() };

describe('AuthController (e2e, mocked deps)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    jest.clearAllMocks();

    const moduleRef: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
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

    app = moduleRef.createNestApplication();
    // Minimal pipes to match runtime validation behaviour
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('POST /auth/forgot-password - silent for unknown email', async () => {
    mockPrisma.user.findUnique.mockResolvedValue(null);

    await request(app.getHttpServer())
      .post('/auth/forgot-password')
      .send({ email: 'unknown@test.com' })
      .expect(204);

    expect(mockMail.sendPasswordReset).not.toHaveBeenCalled();
  });

  it('POST /auth/forgot-password - creates token and sends email', async () => {
    mockPrisma.user.findUnique.mockResolvedValue({ id: 'user-1', email: 'user@test.com' });
    mockPrisma.passwordResetToken.updateMany.mockResolvedValue({ count: 0 });
    mockPrisma.passwordResetToken.create.mockResolvedValue({ token: 'reset-token-xyz' });

    await request(app.getHttpServer())
      .post('/auth/forgot-password')
      .send({ email: 'user@test.com' })
      .expect(204);

    expect(mockPrisma.passwordResetToken.create).toHaveBeenCalled();
    expect(mockMail.sendPasswordReset).toHaveBeenCalledWith('user@test.com', 'reset-token-xyz');
  });

  it('POST /auth/verify-email - marks user as verified for valid token', async () => {
    mockPrisma.emailVerificationToken.findUnique.mockResolvedValue({ usedAt: null, expiresAt: new Date(Date.now() + 3600000), userId: 'user-1' });
    mockPrisma.user.update.mockResolvedValue({});
    mockPrisma.emailVerificationToken.update.mockResolvedValue({});

    await request(app.getHttpServer())
      .post('/auth/verify-email')
      .send({ token: 'valid-token' })
      .expect(204);

    expect(mockPrisma.user.update).toHaveBeenCalledWith({ where: { id: 'user-1' }, data: { emailVerified: true } });
  });

  it('POST /auth/reset-password - updates password and invalidates sessions', async () => {
    mockPrisma.passwordResetToken.findUnique.mockResolvedValue({ usedAt: null, expiresAt: new Date(Date.now() + 3600000), userId: 'user-1' });
    mockPrisma.user.update.mockResolvedValue({});
    mockPrisma.passwordResetToken.update.mockResolvedValue({});
    mockPrisma.session.deleteMany.mockResolvedValue({});

    await request(app.getHttpServer())
      .post('/auth/reset-password')
      .send({ token: 'valid-token', newPassword: 'NewPassword1!' })
      .expect(204);

    expect(mockPrisma.session.deleteMany).toHaveBeenCalledWith({ where: { userId: 'user-1' } });
  });
});
