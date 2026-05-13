import { Injectable, Logger, BadRequestException, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
import { PostHogService } from '../../monitoring/posthog.service';
import { MailService } from '../mail/mail.service';
import Stripe from 'stripe';
import { Plan, SubscriptionStatus, CreditOperation } from '@prisma/client';
import { PLAN_CONFIGS } from './constants/plans';

@Injectable()
export class BillingService {
  private readonly logger = new Logger(BillingService.name);
  private readonly stripe: Stripe;
  private readonly priceIds: Record<Plan, string | undefined>;

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    private readonly posthog: PostHogService,
    private readonly mail: MailService,
  ) {
    this.stripe = new Stripe(this.config.getOrThrow('STRIPE_SECRET_KEY'), {
      apiVersion: '2025-02-24.acacia',
      typescript: true,
    });

    this.priceIds = {
      [Plan.FREE]: undefined,
      [Plan.STARTER]: this.config.get('STRIPE_PRICE_STARTER_MONTHLY'),
      [Plan.PRO]: this.config.get('STRIPE_PRICE_PRO_MONTHLY'),
      [Plan.ENTERPRISE]: this.config.get('STRIPE_PRICE_ENTERPRISE_MONTHLY'),
    };
  }

  // ── Customer management ─────────────────────────────────────────────────────

  async getOrCreateCustomer(organizationId: string, email: string, name: string): Promise<string> {
    const org = await this.prisma.organization.findUniqueOrThrow({
      where: { id: organizationId },
      select: { stripeCustomerId: true, name: true },
    });

    if (org.stripeCustomerId) return org.stripeCustomerId;

    const customer = await this.stripe.customers.create({
      email,
      name: name || org.name,
      metadata: { organizationId },
    });

    await this.prisma.organization.update({
      where: { id: organizationId },
      data: { stripeCustomerId: customer.id },
    });

    return customer.id;
  }

  // ── Checkout ────────────────────────────────────────────────────────────────

  async createCheckoutSession(
    organizationId: string,
    email: string,
    orgName: string,
    plan: Plan,
    successUrl: string,
    cancelUrl: string,
  ): Promise<string> {
    if (plan === Plan.FREE) throw new BadRequestException('Cannot checkout FREE plan');

    const priceId = this.priceIds[plan];
    if (!priceId) throw new BadRequestException(`No price configured for plan ${plan}`);

    const customerId = await this.getOrCreateCustomer(organizationId, email, orgName);

    const session = await this.stripe.checkout.sessions.create({
      customer: customerId,
      mode: 'subscription',
      payment_method_types: ['card'],
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: successUrl,
      cancel_url: cancelUrl,
      subscription_data: {
        trial_period_days: 14,
        metadata: { organizationId, plan: String(plan) },
      },
      metadata: { organizationId, plan: String(plan) },
      allow_promotion_codes: true,
    });

    return session.url ?? session.id;
  }

  // ── Customer portal ─────────────────────────────────────────────────────────

  async createPortalSession(organizationId: string, returnUrl: string): Promise<string> {
    const org = await this.prisma.organization.findUniqueOrThrow({
      where: { id: organizationId },
      select: { stripeCustomerId: true },
    });

    if (!org.stripeCustomerId) throw new NotFoundException('No billing account found');

    const session = await this.stripe.billingPortal.sessions.create({
      customer: org.stripeCustomerId,
      return_url: returnUrl,
    });

    return session.url;
  }

  // ── Subscription state ──────────────────────────────────────────────────────

  async getCurrentSubscription(organizationId: string) {
    return this.prisma.subscription.findFirst({
      where: {
        organizationId,
        status: { in: [SubscriptionStatus.ACTIVE, SubscriptionStatus.TRIALING, SubscriptionStatus.PAST_DUE] },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  // ── Webhook handlers ────────────────────────────────────────────────────────

  constructWebhookEvent(payload: Buffer, signature: string): Stripe.Event {
    return this.stripe.webhooks.constructEvent(
      payload,
      signature,
      this.config.getOrThrow('STRIPE_WEBHOOK_SECRET'),
    );
  }

  async handleSubscriptionCreated(sub: Stripe.Subscription): Promise<void> {
    const orgId = sub.metadata.organizationId;
    const plan = (sub.metadata.plan as Plan) || Plan.STARTER;

    if (!orgId) {
      this.logger.warn('Subscription created without organizationId metadata', { subId: sub.id });
      return;
    }

    const status = this.mapStripeStatus(sub.status);
    const planConfig = PLAN_CONFIGS[plan];

    // Use a transaction callback to capture the updated balance for ledger entry
    await this.prisma.$transaction(async (tx) => {
      const updatedOrg = await tx.organization.update({
        where: { id: orgId },
        data: {
          plan,
          stripeSubscriptionId: sub.id,
          subscriptionStatus: status,
          currentPeriodEnd: new Date(sub.current_period_end * 1000),
          monthlyContentLimit: planConfig.monthlyContentLimit,
          aiCreditsBalance: { increment: planConfig.aiCreditsPerCycle },
        },
        select: { aiCreditsBalance: true },
      });

      await tx.subscription.upsert({
        where: { stripeSubId: sub.id },
        create: {
          organizationId: orgId,
          stripeSubId: sub.id,
          stripePriceId: (sub.items.data[0]?.price.id) ?? '',
          plan,
          status,
          currentPeriodStart: new Date(sub.current_period_start * 1000),
          currentPeriodEnd: new Date(sub.current_period_end * 1000),
          trialStart: sub.trial_start ? new Date(sub.trial_start * 1000) : null,
          trialEnd: sub.trial_end ? new Date(sub.trial_end * 1000) : null,
        },
        update: {
          status,
          currentPeriodStart: new Date(sub.current_period_start * 1000),
          currentPeriodEnd: new Date(sub.current_period_end * 1000),
        },
      });

      await tx.creditLedger.create({
        data: {
          organizationId: orgId,
          operation: CreditOperation.GRANT,
          amount: planConfig.aiCreditsPerCycle,
          balanceAfter: updatedOrg.aiCreditsBalance,
          description: `Credits granted for ${plan} plan subscription`,
          metadata: { stripeSubId: sub.id },
        },
      });
    });

    this.posthog.capture('plan_upgraded', {
      organizationId: orgId,
      plan,
      stripeSubId: sub.id,
      trial: !!sub.trial_end,
    });

    this.logger.log(`Subscription created: org=${orgId}, plan=${plan}`);
  }

  async handleSubscriptionUpdated(sub: Stripe.Subscription): Promise<void> {
    const orgId = sub.metadata.organizationId;
    if (!orgId) return;

    const status = this.mapStripeStatus(sub.status);
    const plan = (sub.metadata.plan as Plan) || Plan.STARTER;

    await this.prisma.$transaction([
      this.prisma.organization.update({
        where: { id: orgId },
        data: {
          plan,
          subscriptionStatus: status,
          currentPeriodEnd: new Date(sub.current_period_end * 1000),
          monthlyContentLimit: PLAN_CONFIGS[plan].monthlyContentLimit,
        },
      }),
      this.prisma.subscription.updateMany({
        where: { stripeSubId: sub.id },
        data: {
          status,
          plan,
          currentPeriodStart: new Date(sub.current_period_start * 1000),
          currentPeriodEnd: new Date(sub.current_period_end * 1000),
          cancelAtPeriodEnd: sub.cancel_at_period_end,
          canceledAt: sub.canceled_at ? new Date(sub.canceled_at * 1000) : null,
        },
      }),
    ]);

    this.logger.log(`Subscription updated: org=${orgId}, status=${status}`);
  }

  async handleSubscriptionDeleted(sub: Stripe.Subscription): Promise<void> {
    const orgId = sub.metadata.organizationId;
    if (!orgId) return;

    await this.prisma.organization.update({
      where: { id: orgId },
      data: {
        plan: Plan.FREE,
        subscriptionStatus: SubscriptionStatus.CANCELED,
        stripeSubscriptionId: null,
        monthlyContentLimit: PLAN_CONFIGS[Plan.FREE].monthlyContentLimit,
      },
    });

    await this.prisma.subscription.updateMany({
      where: { stripeSubId: sub.id },
      data: { status: SubscriptionStatus.CANCELED, canceledAt: new Date() },
    });

    this.logger.log(`Subscription canceled: org=${orgId}`);
  }

  async handleInvoicePaid(invoice: Stripe.Invoice): Promise<void> {
    const sub = invoice.subscription;
    if (!sub || typeof sub !== 'string') return;

    const existing = await this.prisma.subscription.findUnique({
      where: { stripeSubId: sub },
      select: { organizationId: true, plan: true },
    });

    if (!existing) return;

    const planConfig = PLAN_CONFIGS[existing.plan];

    // Atomic increment to avoid race condition between concurrent invoice events
    const updated = await this.prisma.organization.update({
      where: { id: existing.organizationId },
      data: {
        contentUsedThisMonth: 0,
        aiCreditsUsed: 0,
        aiCreditsBalance: { increment: planConfig.aiCreditsPerCycle },
        quotaResetAt: new Date(),
      },
      select: { aiCreditsBalance: true },
    });

    await this.prisma.creditLedger.create({
      data: {
        organizationId: existing.organizationId,
        operation: CreditOperation.GRANT,
        amount: planConfig.aiCreditsPerCycle,
        balanceAfter: updated.aiCreditsBalance,
        description: `Monthly credits renewal — ${existing.plan} plan`,
        metadata: { invoiceId: invoice.id },
      },
    });

    this.posthog.capture('invoice_paid', {
      organizationId: existing.organizationId,
      plan: existing.plan,
      creditsGranted: planConfig.aiCreditsPerCycle,
    });

    this.logger.log(`Invoice paid: org=${existing.organizationId}, credits+=${planConfig.aiCreditsPerCycle}`);
  }

  async handleInvoicePaymentFailed(invoice: Stripe.Invoice): Promise<void> {
    const customerId = typeof invoice.customer === 'string' ? invoice.customer : invoice.customer?.id;
    if (!customerId) return;

    const org = await this.prisma.organization.findFirst({
      where: { stripeCustomerId: customerId },
      select: { id: true, name: true, members: { where: { role: 'OWNER' }, include: { user: { select: { email: true } } }, take: 1 } },
    });

    if (!org) return;

    await this.prisma.organization.update({
      where: { id: org.id },
      data: { subscriptionStatus: SubscriptionStatus.PAST_DUE },
    });

    const ownerEmail = org.members[0]?.user?.email;
    if (ownerEmail) {
      this.mail.sendLowCredits(ownerEmail, org.name, 0).catch(() => undefined);
    }

    this.posthog.capture('invoice_payment_failed', {
      organizationId: org.id,
      invoiceId: invoice.id,
    });

    this.logger.warn(`Invoice payment failed: org=${org.id}, invoice=${invoice.id}`);
  }

  async handleCheckoutCompleted(session: Stripe.Checkout.Session): Promise<void> {
    const orgId = session.metadata?.organizationId;
    const customerId = typeof session.customer === 'string' ? session.customer : session.customer?.id;

    if (!orgId || !customerId) return;

    await this.prisma.organization.update({
      where: { id: orgId },
      data: { stripeCustomerId: customerId },
    });

    this.logger.log(`Checkout completed: org=${orgId}, customer=${customerId}`);
  }

  // ── Credit management ───────────────────────────────────────────────────────

  async consumeCredits(organizationId: string, amount: number, description: string): Promise<void> {
    const org = await this.prisma.organization.findUniqueOrThrow({
      where: { id: organizationId },
      select: { aiCreditsBalance: true },
    });

    if (org.aiCreditsBalance < amount) {
      throw new BadRequestException('Insufficient AI credits');
    }

    const newBalance = org.aiCreditsBalance - amount;

    await this.prisma.$transaction([
      this.prisma.organization.update({
        where: { id: organizationId },
        data: {
          aiCreditsBalance: { decrement: amount },
          aiCreditsUsed: { increment: amount },
        },
      }),
      this.prisma.creditLedger.create({
        data: {
          organizationId,
          operation: CreditOperation.CONSUME,
          amount: -amount,
          balanceAfter: newBalance,
          description,
        },
      }),
    ]);
  }

  async getCreditBalance(organizationId: string): Promise<{ balance: number; used: number }> {
    const org = await this.prisma.organization.findUniqueOrThrow({
      where: { id: organizationId },
      select: { aiCreditsBalance: true, aiCreditsUsed: true },
    });
    return { balance: org.aiCreditsBalance, used: org.aiCreditsUsed };
  }

  // ── Helpers ─────────────────────────────────────────────────────────────────

  private mapStripeStatus(status: Stripe.Subscription.Status): SubscriptionStatus {
    const map: Record<Stripe.Subscription.Status, SubscriptionStatus> = {
      trialing: SubscriptionStatus.TRIALING,
      active: SubscriptionStatus.ACTIVE,
      past_due: SubscriptionStatus.PAST_DUE,
      canceled: SubscriptionStatus.CANCELED,
      incomplete: SubscriptionStatus.INCOMPLETE,
      incomplete_expired: SubscriptionStatus.INCOMPLETE_EXPIRED,
      paused: SubscriptionStatus.PAUSED,
      unpaid: SubscriptionStatus.PAST_DUE,
    };
    return map[status] ?? SubscriptionStatus.INCOMPLETE;
  }
}
