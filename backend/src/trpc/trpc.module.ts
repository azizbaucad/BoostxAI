import { Module } from "@nestjs/common";
import { TrpcService } from "./trpc.service";
import { TrpcRouter } from "./trpc.router";
import { AuthModule } from "../modules/auth/auth.module";
import { BrandModule } from "../modules/brand/brand.module";
import { ContentModule } from "../modules/content/content.module";
import { AnalyticsModule } from "../modules/analytics/analytics.module";
import { ViralScoreModule } from "../modules/viral-score/viral-score.module";

@Module({
  imports: [AuthModule, BrandModule, ContentModule, AnalyticsModule, ViralScoreModule],
  providers: [TrpcService, TrpcRouter],
  exports: [TrpcRouter],
})
export class TrpcModule {}
