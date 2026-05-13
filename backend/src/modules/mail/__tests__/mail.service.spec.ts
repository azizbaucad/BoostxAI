import { Test, TestingModule } from '@nestjs/testing';
import { MailService } from '../mail.service';
import { ConfigService } from '@nestjs/config';

const mockResendSend = jest.fn();

jest.mock('resend', () => ({
  Resend: jest.fn().mockImplementation(() => ({
    emails: { send: mockResendSend },
  })),
}));

const mockConfig = {
  get: jest.fn((key: string, fallback?: string) => {
    const map: Record<string, string> = {
      RESEND_API_KEY: 're_test_key',
      MAIL_FROM: 'BoostxAI <noreply@boostxai.com>',
      FRONTEND_URL: 'http://localhost:3000',
    };
    return map[key] ?? fallback;
  }),
};

describe('MailService', () => {
  let service: MailService;

  beforeEach(async () => {
    jest.clearAllMocks();
    mockResendSend.mockResolvedValue({ data: { id: 'email-1' }, error: null });

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MailService,
        { provide: ConfigService, useValue: mockConfig },
      ],
    }).compile();

    service = module.get<MailService>(MailService);
  });

  it('sendWelcome calls Resend with correct params', async () => {
    await service.sendWelcome('user@test.com', 'Alice');
    expect(mockResendSend).toHaveBeenCalledWith(expect.objectContaining({
      to: 'user@test.com',
      subject: expect.stringContaining('Bienvenue'),
    }));
  });

  it('sendPasswordReset calls Resend and includes token URL', async () => {
    await service.sendPasswordReset('user@test.com', 'reset-token-xyz');
    const call = mockResendSend.mock.calls[0][0];
    expect(call.html).toContain('reset-token-xyz');
    expect(call.subject).toContain('mot de passe');
  });

  it('sendBetaInvite includes invite code in email', async () => {
    await service.sendBetaInvite('user@test.com', 'BETA-123');
    const call = mockResendSend.mock.calls[0][0];
    expect(call.html).toContain('BETA-123');
  });

  it('sendEmailVerification includes token URL', async () => {
    await service.sendEmailVerification('user@test.com', 'verify-abc');
    const call = mockResendSend.mock.calls[0][0];
    expect(call.html).toContain('verify-abc');
  });

  it('sendLowCredits includes balance amount', async () => {
    await service.sendLowCredits('admin@test.com', 'Acme Corp', 5);
    const call = mockResendSend.mock.calls[0][0];
    expect(call.html).toContain('5');
    expect(call.html).toContain('Acme Corp');
  });

  it('does not throw when RESEND_API_KEY is missing', async () => {
    const noKeyConfig = { get: jest.fn().mockReturnValue(undefined) };
    const noKeyModule = await Test.createTestingModule({
      providers: [
        MailService,
        { provide: ConfigService, useValue: noKeyConfig },
      ],
    }).compile();

    const svc = noKeyModule.get<MailService>(MailService);
    await expect(svc.sendWelcome('x@test.com')).resolves.toBeUndefined();
    expect(mockResendSend).not.toHaveBeenCalled();
  });
});
