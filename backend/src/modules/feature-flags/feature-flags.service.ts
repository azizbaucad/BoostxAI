import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { FeatureFlagType } from '@prisma/client';

export interface FlagContext {
  organizationId?: string;
  userId?: string;
  plan?: string;
}

@Injectable()
export class FeatureFlagsService {
  private readonly logger = new Logger(FeatureFlagsService.name);
  private cache = new Map<string, { value: boolean; expiresAt: number }>();
  private readonly TTL_MS = 60_000; // 1 min cache

  constructor(private readonly prisma: PrismaService) {}

  async isEnabled(key: string, context?: FlagContext): Promise<boolean> {
    const cached = this.cache.get(`${key}:${JSON.stringify(context ?? {})}`);
    if (cached && cached.expiresAt > Date.now()) return cached.value;

    const flag = await this.prisma.featureFlag.findUnique({ where: { key } });
    if (!flag || !flag.enabled) {
      this.setCache(key, context, false);
      return false;
    }

    let result = false;

    switch (flag.type) {
      case FeatureFlagType.BOOLEAN:
        result = flag.enabled;
        break;

      case FeatureFlagType.PERCENTAGE:
        if (context?.organizationId) {
          // Deterministic: hash orgId to always give same result
          const hash = this.hashString(context.organizationId + key);
          result = (hash % 100) < (flag.percentage ?? 0);
        }
        break;

      case FeatureFlagType.ALLOWLIST:
        if (context?.organizationId) {
          result = flag.allowlist.includes(context.organizationId);
        } else if (context?.userId) {
          result = flag.allowlist.includes(context.userId);
        }
        break;
    }

    this.setCache(key, context, result);
    return result;
  }

  async getAll(): Promise<Array<{ key: string; enabled: boolean; type: string }>> {
    const flags = await this.prisma.featureFlag.findMany({ orderBy: { key: 'asc' } });
    return flags.map(f => ({ key: f.key, enabled: f.enabled, type: f.type, percentage: f.percentage }));
  }

  async upsert(dto: {
    key: string;
    name: string;
    description?: string;
    type?: FeatureFlagType;
    enabled: boolean;
    percentage?: number;
    allowlist?: string[];
  }) {
    this.clearCache(dto.key);
    return this.prisma.featureFlag.upsert({
      where: { key: dto.key },
      create: {
        key: dto.key,
        name: dto.name,
        description: dto.description,
        type: dto.type ?? FeatureFlagType.BOOLEAN,
        enabled: dto.enabled,
        percentage: dto.percentage,
        allowlist: dto.allowlist ?? [],
      },
      update: {
        enabled: dto.enabled,
        percentage: dto.percentage,
        allowlist: dto.allowlist,
      },
    });
  }

  async toggle(key: string): Promise<boolean> {
    const flag = await this.prisma.featureFlag.findUniqueOrThrow({ where: { key } });
    const updated = await this.prisma.featureFlag.update({
      where: { key },
      data: { enabled: !flag.enabled },
    });
    this.clearCache(key);
    return updated.enabled;
  }

  private setCache(key: string, context: FlagContext | undefined, value: boolean) {
    this.cache.set(`${key}:${JSON.stringify(context ?? {})}`, {
      value,
      expiresAt: Date.now() + this.TTL_MS,
    });
  }

  private clearCache(key: string) {
    for (const k of this.cache.keys()) {
      if (k.startsWith(`${key}:`)) this.cache.delete(k);
    }
  }

  private hashString(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = ((hash << 5) - hash) + str.charCodeAt(i);
      hash |= 0;
    }
    return Math.abs(hash);
  }
}
