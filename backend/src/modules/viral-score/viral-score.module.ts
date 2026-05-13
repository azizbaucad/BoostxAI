import { Module } from "@nestjs/common";
import { ViralScoreService } from "./viral-score.service";

@Module({
  providers: [ViralScoreService],
  exports: [ViralScoreService],
})
export class ViralScoreModule {}
