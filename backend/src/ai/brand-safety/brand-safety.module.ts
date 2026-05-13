import { Module } from "@nestjs/common";
import { BrandSafetyService } from "./brand-safety.service";

@Module({
  providers: [BrandSafetyService],
  exports: [BrandSafetyService],
})
export class BrandSafetyModule {}
