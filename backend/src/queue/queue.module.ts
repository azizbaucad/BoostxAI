import { Module } from "@nestjs/common";
import { BullModule } from "@nestjs/bull";
import {
  QUEUE_CONTENT_GENERATION,
  QUEUE_PUBLISH,
  QUEUE_ANALYTICS_FETCH,
  QUEUE_BRAND_SAFETY_CHECK,
  QUEUE_TREND_SCAN,
} from "./queue.constants";
import { PublishProcessor } from "./publish.processor";
import { AnalyticsFetchProcessor } from "./analytics-fetch.processor";

@Module({
  imports: [
    BullModule.registerQueue(
      { name: QUEUE_CONTENT_GENERATION },
      { name: QUEUE_PUBLISH },
      { name: QUEUE_ANALYTICS_FETCH },
      { name: QUEUE_BRAND_SAFETY_CHECK },
      { name: QUEUE_TREND_SCAN }
    ),
  ],
  providers: [PublishProcessor, AnalyticsFetchProcessor],
  exports: [BullModule],
})
export class QueueModule {}
