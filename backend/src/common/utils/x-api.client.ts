import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance, AxiosError } from 'axios';
import { MetricsService } from '../../monitoring/metrics.service';

const X_API_BASE = 'https://api.twitter.com/2';
const DEFAULT_MAX_RETRIES = 5;
const BASE_BACKOFF_MS = 1000;

export interface XApiResponse<T> {
  data: T;
  meta?: Record<string, unknown>;
  errors?: Array<{ code: number; message: string }>;
}

export interface TweetCreatePayload {
  text: string;
  reply?: { in_reply_to_tweet_id: string };
  media?: { media_ids: string[] };
  poll?: { options: string[]; duration_minutes: number };
}

@Injectable()
export class XApiClient {
  private readonly logger = new Logger(XApiClient.name);
  private readonly maxRetries: number;

  constructor(
    private readonly config: ConfigService,
    private readonly metrics: MetricsService,
  ) {
    this.maxRetries = config.get<number>('X_MAX_RETRIES', DEFAULT_MAX_RETRIES);
  }

  private buildClient(accessToken: string): AxiosInstance {
    return axios.create({
      baseURL: X_API_BASE,
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
        'User-Agent': 'BoostxAI/1.0',
      },
      timeout: 15_000,
    });
  }

  async postTweet(accessToken: string, payload: TweetCreatePayload): Promise<XApiResponse<{ id: string; text: string }>> {
    return this.withRetry('POST /tweets', () =>
      this.buildClient(accessToken).post('/tweets', payload),
    );
  }

  async deleteTweet(accessToken: string, tweetId: string): Promise<void> {
    await this.withRetry(`DELETE /tweets/${tweetId}`, () =>
      this.buildClient(accessToken).delete(`/tweets/${tweetId}`),
    );
  }

  async getUserTweets(
    accessToken: string,
    userId: string,
    params: { max_results?: number; pagination_token?: string } = {},
  ): Promise<XApiResponse<unknown[]>> {
    return this.withRetry(`GET /users/${userId}/tweets`, () =>
      this.buildClient(accessToken).get(`/users/${userId}/tweets`, {
        params: { 'tweet.fields': 'public_metrics,created_at', max_results: 10, ...params },
      }),
    );
  }

  async getTweetMetrics(accessToken: string, tweetId: string): Promise<XApiResponse<unknown>> {
    return this.withRetry(`GET /tweets/${tweetId}`, () =>
      this.buildClient(accessToken).get(`/tweets/${tweetId}`, {
        params: { 'tweet.fields': 'public_metrics,non_public_metrics,organic_metrics' },
      }),
    );
  }

  async getMe(accessToken: string): Promise<XApiResponse<{ id: string; username: string; name: string }>> {
    return this.withRetry('GET /users/me', () =>
      this.buildClient(accessToken).get('/users/me', {
        params: { 'user.fields': 'id,name,username,profile_image_url,public_metrics' },
      }),
    );
  }

  // ── Token refresh ─────────────────────────────────────────────────────────

  async refreshToken(refreshToken: string): Promise<{ access_token: string; refresh_token: string; expires_in: number }> {
    const clientId = this.config.getOrThrow('X_CLIENT_ID');
    const clientSecret = this.config.getOrThrow('X_CLIENT_SECRET');

    const response = await axios.post(
      'https://api.twitter.com/2/oauth2/token',
      new URLSearchParams({
        grant_type: 'refresh_token',
        refresh_token: refreshToken,
        client_id: clientId,
      }),
      {
        auth: { username: clientId, password: clientSecret },
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        timeout: 10_000,
      },
    );

    return response.data;
  }

  // ── Retry logic with exponential backoff on 429 ───────────────────────────

  private async withRetry<T>(operation: string, fn: () => Promise<{ data: T }>): Promise<T> {
    let attempt = 0;

    while (attempt <= this.maxRetries) {
      try {
        this.metrics.xApiCallTotal.inc({ endpoint: operation });
        const res = await fn();
        return res.data;
      } catch (err) {
        const axiosErr = err as AxiosError;
        const status = axiosErr.response?.status;

        if (status === 429) {
          this.metrics.xApiRateLimited.inc();
          const retryAfterHeader = axiosErr.response?.headers['retry-after'];
          const retryAfterMs = retryAfterHeader
            ? parseInt(retryAfterHeader, 10) * 1000
            : this.calculateBackoff(attempt);

          if (attempt >= this.maxRetries) {
            this.logger.error(`X API rate limit exceeded after ${attempt} retries: ${operation}`);
            throw new Error(`X API rate limit exceeded for operation: ${operation}`);
          }

          this.logger.warn(
            `X API 429 rate limit on ${operation} (attempt ${attempt + 1}/${this.maxRetries}). Retrying in ${retryAfterMs}ms`,
          );
          await this.sleep(retryAfterMs);
          attempt++;
          continue;
        }

        if (status && status >= 500 && attempt < this.maxRetries) {
          const backoff = this.calculateBackoff(attempt);
          this.logger.warn(`X API ${status} error on ${operation}. Retrying in ${backoff}ms`);
          await this.sleep(backoff);
          attempt++;
          continue;
        }

        this.metrics.xApiErrors.inc({ status_code: String(status ?? 'unknown') });
        this.logger.error(`X API error on ${operation}: ${status} — ${axiosErr.message}`);
        throw err;
      }
    }

    throw new Error(`X API operation ${operation} failed after ${this.maxRetries} retries`);
  }

  private calculateBackoff(attempt: number): number {
    // Exponential backoff with jitter: base * 2^attempt + random(0..1000)ms
    return Math.min(
      BASE_BACKOFF_MS * Math.pow(2, attempt) + Math.floor(Math.random() * 1000),
      60_000, // cap at 60s
    );
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
