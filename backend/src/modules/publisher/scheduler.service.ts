import { Injectable, Logger } from "@nestjs/common";
import { Cron, CronExpression } from "@nestjs/schedule";
import { PrismaService } from "../../prisma/prisma.service";
import { PublisherService } from "./publisher.service";

@Injectable()
export class SchedulerService {
  private readonly logger = new Logger(SchedulerService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly publisher: PublisherService
  ) {}

  // Every minute — pick up overdue scheduled posts
  @Cron(CronExpression.EVERY_MINUTE)
  async processScheduledPosts() {
    const overdue = await this.prisma.scheduledPost.findMany({
      where: {
        status: "PENDING",
        scheduledAt: { lte: new Date() },
      },
      include: { content: true },
      take: 10,
    });

    for (const post of overdue) {
      this.logger.log(`Processing overdue scheduled post ${post.id}`);
      try {
        if (post.content.type === "THREAD") {
          await this.publisher.publishThread(post.contentId, post.brandId);
        } else {
          await this.publisher.publishTweet(post.contentId, post.brandId);
        }
      } catch (err) {
        this.logger.error(`Scheduler failed for post ${post.id}`, err);
      }
    }
  }

  // Daily — reset monthly quota counter
  @Cron("0 0 1 * *")
  async resetMonthlyQuotas() {
    const now = new Date();
    await this.prisma.organization.updateMany({
      where: { quotaResetAt: { lte: now } },
      data: {
        contentUsedThisMonth: 0,
        quotaResetAt: new Date(now.getFullYear(), now.getMonth() + 1, 1),
      },
    });
    this.logger.log("Monthly content quotas reset");
  }
}
