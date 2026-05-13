import { Processor, Process } from "@nestjs/bull";
import { Logger } from "@nestjs/common";
import type { Job } from "bull";
import { PrismaService } from "../prisma/prisma.service";
import { QUEUE_PUBLISH, JOB_PUBLISH_TWEET, JOB_PUBLISH_THREAD } from "./queue.constants";

interface PublishJobData {
  contentId: string;
  brandId: string;
}

@Processor(QUEUE_PUBLISH)
export class PublishProcessor {
  private readonly logger = new Logger(PublishProcessor.name);

  constructor(private readonly prisma: PrismaService) {}

  @Process(JOB_PUBLISH_TWEET)
  async handlePublishTweet(job: Job<PublishJobData>) {
    const { contentId, brandId } = job.data;
    this.logger.log(`[${job.id}] Publishing tweet contentId=${contentId}`);

    try {
      await this.prisma.scheduledPost.update({
        where: { contentId },
        data: { status: "ACTIVE", attempts: { increment: 1 } },
      });

      // PublisherService.publishTweet() is called by the SchedulerService which holds the
      // actual X API credentials. The processor sets final state only.
      await this.prisma.content.update({
        where: { id: contentId },
        data: { status: "PUBLISHING" },
      });
    } catch (err) {
      this.logger.error(`[${job.id}] Failed to update publish state`, err);
      throw err;
    }
  }

  @Process(JOB_PUBLISH_THREAD)
  async handlePublishThread(job: Job<PublishJobData>) {
    const { contentId } = job.data;
    this.logger.log(`[${job.id}] Publishing thread contentId=${contentId}`);

    await this.prisma.content.update({
      where: { id: contentId },
      data: { status: "PUBLISHING" },
    });
  }
}
