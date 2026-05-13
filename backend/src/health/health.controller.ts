import { Controller, Get } from "@nestjs/common";
import { HealthCheck, HealthCheckService, MemoryHealthIndicator } from "@nestjs/terminus";
import { ApiTags, ApiOperation } from "@nestjs/swagger";
import { PrismaHealthIndicator } from "./prisma-health.indicator";
import { RedisHealthIndicator } from "./redis-health.indicator";

@ApiTags("health")
@Controller("health")
export class HealthController {
  constructor(
    private readonly health: HealthCheckService,
    private readonly prisma: PrismaHealthIndicator,
    private readonly redis: RedisHealthIndicator,
    private readonly memory: MemoryHealthIndicator
  ) {}

  @Get()
  @HealthCheck()
  @ApiOperation({ summary: "Health check — database + redis + memory" })
  check() {
    return this.health.check([
      () => this.prisma.isHealthy("database"),
      () => this.redis.isHealthy("redis"),
      () => this.memory.checkHeap("memory_heap", 512 * 1024 * 1024),
    ]);
  }

  @Get("ping")
  @ApiOperation({ summary: "Simple liveness probe" })
  ping() {
    return { status: "ok", timestamp: new Date().toISOString(), version: process.env.npm_package_version ?? "1.0.0" };
  }
}
