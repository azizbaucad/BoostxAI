import { Module } from "@nestjs/common";
import { PublisherService } from "./publisher.service";
import { PublisherController } from "./publisher.controller";
import { SchedulerService } from "./scheduler.service";

@Module({
  providers: [PublisherService, SchedulerService],
  controllers: [PublisherController],
  exports: [PublisherService],
})
export class PublisherModule {}
