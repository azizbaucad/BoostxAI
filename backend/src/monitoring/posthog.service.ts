import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PostHog } from 'posthog-node';

@Injectable()
export class PostHogService implements OnModuleDestroy {
  private readonly logger = new Logger(PostHogService.name);
  private readonly client: PostHog | null = null;

  constructor(private readonly config: ConfigService) {
    const key = config.get<string>('POSTHOG_API_KEY');
    if (key) {
      this.client = new PostHog(key, {
        host: config.get('POSTHOG_HOST', 'https://eu.posthog.com'),
        flushAt: 20,
        flushInterval: 10_000,
      });
    } else {
      this.logger.warn('POSTHOG_API_KEY not set — analytics disabled');
    }
  }

  capture(event: string, properties: Record<string, unknown> & { organizationId?: string; userId?: string }) {
    if (!this.client) return;
    const distinctId = properties.organizationId ?? properties.userId ?? 'anonymous';
    this.client.capture({ distinctId, event, properties });
  }

  identify(userId: string, traits: Record<string, unknown>) {
    if (!this.client) return;
    this.client.identify({ distinctId: userId, properties: traits });
  }

  groupIdentify(organizationId: string, traits: Record<string, unknown>) {
    if (!this.client) return;
    this.client.groupIdentify({ groupType: 'organization', groupKey: organizationId, properties: traits });
  }

  async onModuleDestroy() {
    await this.client?.shutdown();
  }
}
