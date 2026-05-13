import { Module, Global } from '@nestjs/common';
import { MetricsService } from './metrics.service';
import { MetricsController } from './metrics.controller';
import { PostHogService } from './posthog.service';

@Global()
@Module({
  controllers: [MetricsController],
  providers: [MetricsService, PostHogService],
  exports: [MetricsService, PostHogService],
})
export class MonitoringModule {}
