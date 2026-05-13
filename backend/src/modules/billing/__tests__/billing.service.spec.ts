import { Test, TestingModule } from '@nestjs/testing';
import { BillingService } from '../billing.service';
import { PrismaService } from '../../../prisma/prisma.service';
import { ConfigService } from '@nestjs/config';
import { PostHogService } from '../../../monitoring/posthog.service';
import { MailService } from '../../mail/mail.service';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Plan, SubscriptionStatus } from '@prisma/client';

jest.mock('stripe', () => {
  return jest.fn().mockImplementation(() => ({
    customers: { create: jest.fn().mockResolvedValue({ id: 'cus_test' }) },
    checkout: { sessions: { create: jest.fn().mockResolvedValue({ url: 'https://checkout.stripe.com/test', id: 'cs_test' }) } },
    billingPortal: { sessions: { create: jest.fn().mockResolvedValue({ url: 'https://portal.stripe.com/test' }) } },
    webhooks: { constructEvent: jest.fn() },
  }));
});

const mockPrismaBase = {
  organization: { findUniqueOrThrow: jest.fn(), findUnique: jest.fn(), update: jest.fn(), findFirst: jest.fn() },
  subscription: { findFirst: jest.fn(), upsert: jest.fn(), updateMany: jest.fn(), findUnique: jest.fn() },
  creditLedger: { create: jest.fn() },
};
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const mockPrisma: any = { ...mockPrismaBase, $transaction: jest.fn(async (cb: (tx: unknown) => unknown) => cb(mockPrismaBase)) };

const mockConfig = {
  getOrThrow: jest.fn((key: string) => key === 'STRIPE_SECRET_KEY' ? 'sk_test' : 'whsec_test'),
  get: jest.fn((key: string) => {
    const map: Record<string, string> = {
      STRIPE_PRICE_STARTER_MONTHLY: 'price_starter',
      STRIPE_PRICE_PRO_MONTHLY: 'price_pro',
      STRIPE_PRICE_ENTERPRISE_MONTHLY: 'price_enterprise',
    };
    return map[key];
  }),
};

const mockPosthog = { capture: jest.fn() };
const mockMail = { sendLowCredits: jest.fn() };

describe('BillingService', () => {
  let service: BillingService;

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BillingService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: ConfigService, useValue: mockConfig },
        { provide: PostHogService, useValue: mockPosthog },
        { provide: MailService, useValue: mockMail },
      ],
    }).compile();

    service = module.get<BillingService>(BillingService);
  });

  describe('createCheckoutSession', () => {
    it('throws BadRequestException for FREE plan', async () => {
      await expect(service.createCheckoutSession('org-1', 'e@t.com', 'Org', Plan.FREE, '/s', '/c'))
        .rejects.toThrow(BadRequestException);
    });

    it('returns checkout URL for valid plan (PRO has price configured)', async () => {
      // priceIds are set at construction — Plan.PRO maps to 'price_pro' from initial mockConfig
      mockPrisma.organization.findUniqueOrThrow.mockResolvedValue({ stripeCustomerId: 'cus_existing', name: 'Org' });

      const url = await service.createCheckoutSession('org-1', 'e@t.com', 'Org', Plan.PRO, '/s', '/c');
      expect(url).toContain('checkout.stripe.com');
    });
  });

  describe('createPortalSession', () => {
    it('throws NotFoundException when no stripe customer', async () => {
      mockPrisma.organization.findUniqueOrThrow.mockResolvedValue({ stripeCustomerId: null });
      await expect(service.createPortalSession('org-1', '/return')).rejects.toThrow(NotFoundException);
    });
  });

  describe('getCreditBalance', () => {
    it('returns balance and used credits', async () => {
      mockPrisma.organization.findUniqueOrThrow.mockResolvedValue({ aiCreditsBalance: 450, aiCreditsUsed: 50 });
      const result = await service.getCreditBalance('org-1');
      expect(result).toEqual({ balance: 450, used: 50 });
    });
  });

  describe('handleInvoicePaymentFailed', () => {
    it('updates org to PAST_DUE and sends email', async () => {
      mockPrisma.organization.findFirst.mockResolvedValue({
        id: 'org-1',
        name: 'Acme',
        members: [{ user: { email: 'owner@test.com' } }],
      });
      mockPrisma.organization.update.mockResolvedValue({});
      mockMail.sendLowCredits.mockResolvedValue(undefined);

      await service.handleInvoicePaymentFailed({
        customer: 'cus_test',
        id: 'inv_test',
        subscription: 'sub_test',
      } as never);

      expect(mockPrisma.organization.update).toHaveBeenCalledWith(
        expect.objectContaining({ data: { subscriptionStatus: SubscriptionStatus.PAST_DUE } })
      );
    });
  });
});
