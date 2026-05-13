import {
  Controller, Get, Post, Delete, Patch, Body, Param, UseGuards, HttpCode, HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { TeamService } from './team.service';
import { CreateInviteCodeDto, AcceptInviteDto, UpdateRoleDto } from './dto/team.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { OrgMemberGuard } from '../../common/guards/org-member.guard';
import { CurrentUser, JwtUser } from '../../common/decorators/current-user.decorator';
import { OrgId } from '../../common/decorators/organization.decorator';

@ApiTags('Team')
@ApiBearerAuth('JWT')
@UseGuards(JwtAuthGuard, OrgMemberGuard)
@Controller('team')
export class TeamController {
  constructor(private readonly team: TeamService) {}

  @Get('members')
  @ApiOperation({ summary: 'List organization members' })
  async getMembers(@OrgId() orgId: string) {
    return this.team.getMembers(orgId);
  }

  @Get('invites')
  @ApiOperation({ summary: 'List active invite codes' })
  async listInvites(@OrgId() orgId: string) {
    return this.team.listInviteCodes(orgId);
  }

  @Post('invite')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Generate a team invite code' })
  async createInvite(
    @OrgId() orgId: string,
    @CurrentUser() user: JwtUser,
    @Body() dto: CreateInviteCodeDto,
  ) {
    return this.team.createInviteCode(orgId, user.sub, dto);
  }

  @Post('invite/accept')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Accept a team invite code (join organization)' })
  async acceptInvite(
    @CurrentUser() user: JwtUser,
    @Body() dto: AcceptInviteDto,
  ) {
    await this.team.acceptInvite(dto.code, user.sub);
  }

  @Delete('members/:userId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Remove a member from the organization' })
  async removeMember(
    @OrgId() orgId: string,
    @CurrentUser() user: JwtUser,
    @Param('userId') targetUserId: string,
  ) {
    await this.team.removeMember(orgId, targetUserId, user.sub);
  }

  @Patch('members/:userId/role')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Update member role' })
  async updateRole(
    @OrgId() orgId: string,
    @CurrentUser() user: JwtUser,
    @Param('userId') targetUserId: string,
    @Body() dto: UpdateRoleDto,
  ) {
    await this.team.updateRole(orgId, targetUserId, dto.role, user.sub);
  }
}
