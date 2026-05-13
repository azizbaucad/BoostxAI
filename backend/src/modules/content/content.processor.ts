import { Processor, Process } from "@nestjs/bull";
import { Logger } from "@nestjs/common";
import type { Job } from "bull";
import { PrismaService } from "../../prisma/prisma.service";

@Processor("content-generation")
export class ContentGenerationProcessor {
  private readonly logger = new Logger(ContentGenerationProcessor.name);

  constructor(private readonly prisma: PrismaService) {}

  @Process("publish")
  async handlePublish(job: Job<{ contentId: string; brandId: string }>) {
    const { contentId, brandId } = job.data;
    this.logger.log(`Processing publish job for content ${contentId}`);

    try {
      await this.prisma.scheduledPost.update({
        where: { contentId },
        data: { status: "ACTIVE", attempts: { increment: 1 } },
      });

      // Publisher service will be injected here in production
      // For now we update status to simulate the flow
      await this.prisma.scheduledPost.update({
        where: { contentId },
        data: { status: "COMPLETED", publishedAt: new Date() },
      });

      await this.prisma.content.update({
        where: { id: contentId },
        data: { status: "PUBLISHED", publishedAt: new Date() },
      });

      this.logger.log(`Content ${contentId} published successfully`);
    } catch (err) {
      this.logger.error(`Failed to publish content ${contentId}`, err);
      await this.prisma.scheduledPost.update({
        where: { contentId },
        data: {
          status: "FAILED",
          lastError: err instanceof Error ? err.message : String(err),
        },
      });
      throw err;
    }
  }
}
