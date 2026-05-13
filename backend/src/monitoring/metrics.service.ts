import { Injectable, OnModuleInit } from '@nestjs/common';
import {
  Registry,
  Counter,
  Histogram,
  Gauge,
  collectDefaultMetrics,
} from 'prom-client';

@Injectable()
export class MetricsService implements OnModuleInit {
  readonly registry = new Registry();

  // HTTP
  readonly httpRequestTotal: Counter;
  readonly httpRequestDuration: Histogram;
  readonly httpRequestErrors: Counter;

  // Business
  readonly contentGenerated: Counter;
  readonly contentPublished: Counter;
  readonly contentFailed: Counter;
  readonly aiCreditsConsumed: Counter;
  readonly activeSubscriptions: Gauge;

  // X API
  readonly xApiCallTotal: Counter;
  readonly xApiRateLimited: Counter;
  readonly xApiErrors: Counter;

  // Queue
  readonly queueJobCompleted: Counter;
  readonly queueJobFailed: Counter;
  readonly queueJobDuration: Histogram;

  constructor() {
    const defaultLabels = { app: 'boostxai-api' };
    this.registry.setDefaultLabels(defaultLabels);

    this.httpRequestTotal = new Counter({
      name: 'http_requests_total',
      help: 'Total HTTP requests',
      labelNames: ['method', 'route', 'status_code'],
      registers: [this.registry],
    });

    this.httpRequestDuration = new Histogram({
      name: 'http_request_duration_seconds',
      help: 'HTTP request duration in seconds',
      labelNames: ['method', 'route'],
      buckets: [0.01, 0.05, 0.1, 0.3, 0.5, 1, 2, 5],
      registers: [this.registry],
    });

    this.httpRequestErrors = new Counter({
      name: 'http_request_errors_total',
      help: 'Total HTTP request errors (5xx)',
      labelNames: ['method', 'route'],
      registers: [this.registry],
    });

    this.contentGenerated = new Counter({
      name: 'content_generated_total',
      help: 'Total content pieces generated',
      labelNames: ['plan', 'type'],
      registers: [this.registry],
    });

    this.contentPublished = new Counter({
      name: 'content_published_total',
      help: 'Total content pieces published to X',
      labelNames: ['plan'],
      registers: [this.registry],
    });

    this.contentFailed = new Counter({
      name: 'content_failed_total',
      help: 'Total content generation failures',
      labelNames: ['reason'],
      registers: [this.registry],
    });

    this.aiCreditsConsumed = new Counter({
      name: 'ai_credits_consumed_total',
      help: 'Total AI credits consumed',
      labelNames: ['plan', 'operation'],
      registers: [this.registry],
    });

    this.activeSubscriptions = new Gauge({
      name: 'active_subscriptions',
      help: 'Number of active paid subscriptions',
      labelNames: ['plan'],
      registers: [this.registry],
    });

    this.xApiCallTotal = new Counter({
      name: 'x_api_calls_total',
      help: 'Total X API calls',
      labelNames: ['endpoint'],
      registers: [this.registry],
    });

    this.xApiRateLimited = new Counter({
      name: 'x_api_rate_limited_total',
      help: 'Total X API 429 rate-limit responses',
      registers: [this.registry],
    });

    this.xApiErrors = new Counter({
      name: 'x_api_errors_total',
      help: 'Total X API errors',
      labelNames: ['status_code'],
      registers: [this.registry],
    });

    this.queueJobCompleted = new Counter({
      name: 'queue_jobs_completed_total',
      help: 'Total queue jobs completed',
      labelNames: ['queue'],
      registers: [this.registry],
    });

    this.queueJobFailed = new Counter({
      name: 'queue_jobs_failed_total',
      help: 'Total queue jobs failed',
      labelNames: ['queue'],
      registers: [this.registry],
    });

    this.queueJobDuration = new Histogram({
      name: 'queue_job_duration_seconds',
      help: 'Queue job duration in seconds',
      labelNames: ['queue'],
      buckets: [0.1, 0.5, 1, 5, 10, 30, 60],
      registers: [this.registry],
    });
  }

  onModuleInit(): void {
    collectDefaultMetrics({ register: this.registry });
  }

  async getMetrics(): Promise<string> {
    return this.registry.metrics();
  }
}
