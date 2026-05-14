import { Module } from "@nestjs/common";
import { BullModule } from "@nestjs/bull";
import { ContentController } from "./content.controller";
import { ContentService } from "./content.service";
import { ContentGenerationProcessor } from "./content.processor";
import { WorkflowService } from "./workflow.service";
import { WorkflowController } from "./workflow.controller";
import { BrandModule } from "../brand/brand.module";
import { PublisherModule } from "../publisher/publisher.module";
import { ViralScoreModule } from "../viral-score/viral-score.module";
import { BrandSafetyModule } from "../../ai/brand-safety/brand-safety.module";
import { RealtimeModule } from "../../realtime/realtime.module";
import { CreditGuard } from "../billing/credit-guard.service";

@Module({
  imports: [
    BullModule.registerQueue({ name: "content-generation" }),
    BrandModule,
    ViralScoreModule,
    BrandSafetyModule,
    RealtimeModule,
    PublisherModule,
  ],
  controllers: [ContentController, WorkflowController],
  providers: [ContentService, ContentGenerationProcessor, WorkflowService, CreditGuard],
  exports: [ContentService],
})
export class ContentModule {}
