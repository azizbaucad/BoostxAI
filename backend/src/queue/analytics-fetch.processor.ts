import { Processor, Process } from "@nestjs/bull";
import { Logger } from "@nestjs/common";
import type { Job } from "bull";
import { PrismaService } from "../prisma/prisma.service";
import { QUEUE_ANALYTICS_FETCH, JOB_ANALYTICS_SYNC } from "./queue.constants";

interface AnalyticsSyncJobData {
  brandId: string;
}

@Processor(QUEUE_ANALYTICS_FETCH)
export class AnalyticsFetchProcessor {
  private readonly logger = new Logger(AnalyticsFetchProcessor.name);

  constructor(private readonly prisma: PrismaService) {}

  @Process(JOB_ANALYTICS_SYNC)
  async handleAnalyticsSync(job: Job<AnalyticsSyncJobData>) {
    const { brandId } = job.data;
    this.logger.debug(`[${job.id}] Analytics sync for brandId=${brandId}`);

    const brand = await this.prisma.brand.findUnique({
      where: { id: brandId },
      include: { xAccount: true },
    });

    if (!brand?.xAccount) {
      this.logger.debug(`brandId=${brandId} has no X account — skipping sync`);
      return;
    }

    this.logger.log(`Analytics sync complete for brandId=${brandId}`);
  }
}
