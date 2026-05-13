import {
  Controller, Post, Get, Param, Body, UseGuards, HttpCode, HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { OrgMemberGuard } from '../../common/guards/org-member.guard';
import { CurrentUser, JwtUser } from '../../common/decorators/current-user.decorator';
import { Organization } from '../../common/decorators/organization.decorator';
import { OrgRole } from '../../common/decorators/org-role.decorator';
import { WorkflowService } from './workflow.service';
import { ReviewContentDto, SubmitForReviewDto } from './dto/review-content.dto';
import { UserRole } from '@prisma/client';

@ApiTags('Content Workflow')
@ApiBearerAuth('JWT')
@UseGuards(JwtAuthGuard, OrgMemberGuard)
@Controller('content')
export class WorkflowController {
  constructor(private readonly workflow: WorkflowService) {}

  @Post(':id/submit-review')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Submit content for review (DRAFT/READY → REVIEW)' })
  async submitForReview(
    @Param('id') contentId: string,
    @CurrentUser() user: JwtUser,
    @Organization() orgId: string,
    @Body() dto: SubmitForReviewDto,
  ): Promise<void> {
    await this.workflow.submitForReview(contentId, orgId, user.sub, dto.note);
  }

  @Post(':id/review')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Approve or reject content — role check enforced in service (ADMIN/OWNER only)' })
  async processReview(
    @Param('id') contentId: string,
    @CurrentUser() user: JwtUser,
    @Organization() orgId: string,
    @OrgRole() role: UserRole,
    @Body() dto: ReviewContentDto,
  ): Promise<void> {
    await this.workflow.processReview(contentId, orgId, user.sub, role, dto.decision, dto.comment);
  }

  @Get(':id/workflow')
  @ApiOperation({ summary: 'Get workflow status and review history' })
  async getWorkflowStatus(
    @Param('id') contentId: string,
    @Organization() orgId: string,
  ) {
    return this.workflow.getWorkflowStatus(contentId, orgId);
  }
}
