import { Injectable, Logger, BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { ContentStatus, UserRole } from '@prisma/client';
import { RealtimeService } from '../../realtime/realtime.service';
import { ReviewDecision } from './dto/review-content.dto';

type AllowedTransitions = Partial<Record<ContentStatus, ContentStatus[]>>;

const WORKFLOW_TRANSITIONS: AllowedTransitions = {
  [ContentStatus.DRAFT]: [ContentStatus.REVIEW],
  [ContentStatus.READY]: [ContentStatus.REVIEW],
  [ContentStatus.REVIEW]: [ContentStatus.APPROVED, ContentStatus.DRAFT],
  [ContentStatus.APPROVED]: [ContentStatus.SCHEDULED, ContentStatus.DRAFT],
  [ContentStatus.SCHEDULED]: [ContentStatus.DRAFT],
  [ContentStatus.FAILED]: [ContentStatus.DRAFT],
  [ContentStatus.PUBLISHED]: [ContentStatus.ARCHIVED],
};

@Injectable()
export class WorkflowService {
  private readonly logger = new Logger(WorkflowService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly realtime: RealtimeService,
  ) {}

  async submitForReview(
    contentId: string,
    organizationId: string,
    submitterId: string,
    note?: string,
  ): Promise<void> {
    const content = await this.getContentOrThrow(contentId, organizationId);

    const allowed = WORKFLOW_TRANSITIONS[content.status];
    if (!allowed?.includes(ContentStatus.REVIEW)) {
      throw new BadRequestException(
        `Cannot submit for review from status ${content.status}`,
      );
    }

    await this.prisma.$transaction([
      this.prisma.content.update({
        where: { id: contentId },
        data: { status: ContentStatus.REVIEW },
      }),
      this.prisma.contentReview.upsert({
        where: { contentId },
        create: { contentId, reviewerId: submitterId, status: 'PENDING', comment: note },
        update: { status: 'PENDING', comment: note, reviewedAt: new Date() },
      }),
      this.prisma.auditLog.create({
        data: {
          userId: submitterId,
          action: 'SUBMIT_REVIEW',
          resource: 'content',
          resourceId: contentId,
          metadata: { note, from: content.status, to: ContentStatus.REVIEW },
        },
      }),
    ]);

    this.realtime.emitWorkflowTransition(organizationId, contentId, content.status, ContentStatus.REVIEW, submitterId);
    this.logger.log(`Content ${contentId} submitted for review by ${submitterId}`);
  }

  async processReview(
    contentId: string,
    organizationId: string,
    reviewerId: string,
    reviewerRole: UserRole,
    decision: ReviewDecision,
    comment?: string,
  ): Promise<void> {
    if (reviewerRole === UserRole.VIEWER || reviewerRole === UserRole.EDITOR) {
      throw new ForbiddenException('Only ADMIN and OWNER can approve or reject content');
    }

    const content = await this.getContentOrThrow(contentId, organizationId);

    if (content.status !== ContentStatus.REVIEW) {
      throw new BadRequestException(`Content is not in REVIEW status (current: ${content.status})`);
    }

    const newStatus =
      decision === ReviewDecision.APPROVE
        ? ContentStatus.APPROVED
        : ContentStatus.DRAFT;

    const reviewStatus =
      decision === ReviewDecision.APPROVE ? 'APPROVED' :
      decision === ReviewDecision.REJECT ? 'REJECTED' : 'REJECTED';

    await this.prisma.$transaction([
      this.prisma.content.update({
        where: { id: contentId },
        data: {
          status: newStatus,
          approvedById: decision === ReviewDecision.APPROVE ? reviewerId : undefined,
        },
      }),
      this.prisma.contentReview.update({
        where: { contentId },
        data: { status: reviewStatus, comment, reviewedAt: new Date() },
      }),
      this.prisma.auditLog.create({
        data: {
          userId: reviewerId,
          action: decision === ReviewDecision.APPROVE ? 'APPROVE_CONTENT' : 'REJECT_CONTENT',
          resource: 'content',
          resourceId: contentId,
          metadata: { decision, comment, from: ContentStatus.REVIEW, to: newStatus },
        },
      }),
    ]);

    this.realtime.emitWorkflowTransition(organizationId, contentId, ContentStatus.REVIEW, newStatus, reviewerId);
    this.logger.log(`Content ${contentId} ${decision.toLowerCase()}d by ${reviewerId}`);
  }

  async getWorkflowStatus(contentId: string, organizationId: string) {
    const content = await this.getContentOrThrow(contentId, organizationId);
    const review = await this.prisma.contentReview.findUnique({
      where: { contentId },
      include: { reviewer: { select: { id: true, name: true, email: true } } },
    });

    return {
      contentId,
      currentStatus: content.status,
      allowedTransitions: WORKFLOW_TRANSITIONS[content.status] ?? [],
      review: review ?? null,
    };
  }

  private async getContentOrThrow(contentId: string, organizationId: string) {
    const content = await this.prisma.content.findFirst({
      where: { id: contentId, brand: { organizationId } },
      select: { id: true, status: true, brandId: true },
    });

    if (!content) throw new NotFoundException('Content not found or access denied');
    return content;
  }
}
