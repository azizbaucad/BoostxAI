import { Injectable } from '@nestjs/common';
import { HealthIndicator, HealthIndicatorResult, HealthCheckError } from '@nestjs/terminus';
import { UpstashService } from '../redis/upstash.service';

@Injectable()
export class RedisHealthIndicator extends HealthIndicator {
  constructor(private readonly redis: UpstashService) {
    super();
  }

  async isHealthy(key: string): Promise<HealthIndicatorResult> {
    try {
      await this.redis.set('__health__', '1', 5);
      const val = await this.redis.get('__health__');
      const isUp = val === '1';
      return this.getStatus(key, isUp);
    } catch (err) {
      throw new HealthCheckError('Redis check failed', this.getStatus(key, false, { error: (err as Error).message }));
    }
  }
}
