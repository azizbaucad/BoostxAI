import {
  Controller, Post, Req, Res, Headers, HttpCode, HttpStatus, Logger, RawBodyRequest,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { ApiTags, ApiOperation, ApiExcludeEndpoint } from '@nestjs/swagger';
import { BillingService } from './billing.service';
import Stripe from 'stripe';

@ApiTags('Webhooks')
@Controller('webhooks')
export class StripeWebhookController {
  private readonly logger = new Logger(StripeWebhookController.name);

  constructor(private readonly billing: BillingService) {}

  @Post('stripe')
  @HttpCode(HttpStatus.OK)
  @ApiExcludeEndpoint()
  async handleStripeWebhook(
    @Req() req: RawBodyRequest<Request>,
    @Res() res: Response,
    @Headers('stripe-signature') signature: string,
  ) {
    if (!req.rawBody) {
      return res.status(HttpStatus.BAD_REQUEST).json({ error: 'No raw body' });
    }

    let event: Stripe.Event;
    try {
      event = this.billing.constructWebhookEvent(req.rawBody, signature);
    } catch (err: any) {
      this.logger.warn(`Stripe webhook signature verification failed: ${err.message}`);
      return res.status(HttpStatus.BAD_REQUEST).json({ error: 'Invalid signature' });
    }

    try {
      await this.processEvent(event);
    } catch (err: any) {
      this.logger.error(`Webhook processing error [${event.type}]`, err);
      return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({ error: 'Processing failed' });
    }

    return res.status(HttpStatus.OK).json({ received: true });
  }

  private async processEvent(event: Stripe.Event): Promise<void> {
    this.logger.log(`Processing webhook: ${event.type}`);

    switch (event.type) {
      case 'customer.subscription.created':
        await this.billing.handleSubscriptionCreated(event.data.object as Stripe.Subscription);
        break;
      case 'customer.subscription.updated':
        await this.billing.handleSubscriptionUpdated(event.data.object as Stripe.Subscription);
        break;
      case 'customer.subscription.deleted':
        await this.billing.handleSubscriptionDeleted(event.data.object as Stripe.Subscription);
        break;
      case 'invoice.paid':
        await this.billing.handleInvoicePaid(event.data.object as Stripe.Invoice);
        break;
      case 'invoice.payment_failed':
        await this.billing.handleInvoicePaymentFailed(event.data.object as Stripe.Invoice);
        break;
      case 'checkout.session.completed':
        await this.billing.handleCheckoutCompleted(event.data.object as Stripe.Checkout.Session);
        break;
      default:
        this.logger.debug(`Unhandled webhook event: ${event.type}`);
    }
  }
}
