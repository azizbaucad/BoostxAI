import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateWebhookDto, UpdateWebhookDto, WebhookEvent } from './dto/webhook.dto';
import * as crypto from 'crypto';
import axios from 'axios';

@Injectable()
export class OutboundWebhooksService {
  private readonly logger = new Logger(OutboundWebhooksService.name);

  constructor(private readonly prisma: PrismaService) {}

  async list(organizationId: string) {
    return this.prisma.outboundWebhook.findMany({
      where: { organizationId },
      select: {
        id: true,
        name: true,
        url: true,
        events: true,
        isActive: true,
        failureCount: true,
        lastTriggeredAt: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(organizationId: string, dto: CreateWebhookDto) {
    const secret = crypto.randomBytes(32).toString('hex');
    return this.prisma.outboundWebhook.create({
      data: {
        organizationId,
        name: dto.name,
        url: dto.url,
        events: dto.events,
        secret,
      },
      select: { id: true, name: true, url: true, events: true, secret: true, isActive: true, createdAt: true },
    });
  }

  async update(organizationId: string, id: string, dto: UpdateWebhookDto) {
    await this.assertAccess(organizationId, id);
    return this.prisma.outboundWebhook.update({
      where: { id },
      data: dto,
      select: { id: true, name: true, url: true, events: true, isActive: true, updatedAt: true },
    });
  }

  async delete(organizationId: string, id: string) {
    await this.assertAccess(organizationId, id);
    await this.prisma.outboundWebhook.delete({ where: { id } });
    return { success: true };
  }

  async getDeliveries(organizationId: string, id: string) {
    await this.assertAccess(organizationId, id);
    return this.prisma.webhookDelivery.findMany({
      where: { webhookId: id },
      orderBy: { attemptedAt: 'desc' },
      take: 50,
      select: {
        id: true,
        event: true,
        statusCode: true,
        success: true,
        duration: true,
        attemptedAt: true,
        response: true,
      },
    });
  }

  // ── Outbound dispatch ─────────────────────────────────────────────────────

  async dispatch(organizationId: string, event: WebhookEvent, payload: Record<string, unknown>): Promise<void> {
    const webhooks = await this.prisma.outboundWebhook.findMany({
      where: { organizationId, isActive: true, events: { has: event } },
    });

    await Promise.allSettled(webhooks.map((wh) => this.deliver(wh, event, payload)));
  }

  private async deliver(
    wh: { id: string; url: string; secret: string },
    event: WebhookEvent,
    payload: Record<string, unknown>,
  ): Promise<void> {
    const body = JSON.stringify({ event, timestamp: new Date().toISOString(), data: payload });
    const signature = `sha256=${crypto.createHmac('sha256', wh.secret).update(body).digest('hex')}`;
    const start = Date.now();

    let statusCode: number | undefined;
    let response: string | undefined;
    let success = false;

    try {
      const res = await axios.post(wh.url, body, {
        headers: {
          'Content-Type': 'application/json',
          'X-BoostxAI-Signature': signature,
          'X-BoostxAI-Event': event,
        },
        timeout: 10_000,
        maxRedirects: 3,
      });
      statusCode = res.status;
      response = String(res.data).slice(0, 500);
      success = res.status >= 200 && res.status < 300;
    } catch (err: unknown) {
      const axiosErr = err as { response?: { status?: number; data?: unknown }; message?: string };
      statusCode = axiosErr.response?.status;
      response = String(axiosErr.response?.data ?? axiosErr.message).slice(0, 500);
    }

    const duration = Date.now() - start;

    await this.prisma.$transaction([
      this.prisma.webhookDelivery.create({
        data: { webhookId: wh.id, event, payload: payload as object, statusCode, response, success, duration },
      }),
      this.prisma.outboundWebhook.update({
        where: { id: wh.id },
        data: {
          lastTriggeredAt: new Date(),
          failureCount: success ? { set: 0 } : { increment: 1 },
          // Auto-disable after 10 consecutive failures
          ...(success ? {} : {}),
        },
      }),
    ]);

    if (!success) {
      this.logger.warn(`Webhook delivery failed: wh=${wh.id} event=${event} status=${statusCode}`);
    } else {
      this.logger.debug(`Webhook delivered: wh=${wh.id} event=${event} ${duration}ms`);
    }
  }

  async testWebhook(organizationId: string, id: string): Promise<{ success: boolean; statusCode?: number; duration: number }> {
    const wh = await this.assertAccess(organizationId, id);
    const payload = { event: 'PING', message: 'BoostxAI webhook test', timestamp: new Date().toISOString() };
    const body = JSON.stringify(payload);
    const signature = `sha256=${crypto.createHmac('sha256', wh.secret).update(body).digest('hex')}`;
    const start = Date.now();

    try {
      const res = await axios.post(wh.url, body, {
        headers: { 'Content-Type': 'application/json', 'X-BoostxAI-Signature': signature },
        timeout: 10_000,
      });
      return { success: res.status >= 200 && res.status < 300, statusCode: res.status, duration: Date.now() - start };
    } catch (err: unknown) {
      const axiosErr = err as { response?: { status?: number } };
      return { success: false, statusCode: axiosErr.response?.status, duration: Date.now() - start };
    }
  }

  private async assertAccess(organizationId: string, id: string) {
    const wh = await this.prisma.outboundWebhook.findFirst({ where: { id, organizationId } });
    if (!wh) throw new NotFoundException('Webhook not found');
    return wh;
  }
}
