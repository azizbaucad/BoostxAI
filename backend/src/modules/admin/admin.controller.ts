import {
  Controller, Get, Post, Patch, Param, Body, Query,
  UseGuards, HttpCode, HttpStatus, ParseIntPipe, DefaultValuePipe,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { AdminGuard } from './admin.guard';
import { AdminService } from './admin.service';
import { IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

class BulkInviteDto {
  @ApiProperty({ example: 10, description: 'Number of pending users to invite' })
  @IsNumber()
  @Min(1)
  @Type(() => Number)
  count: number;
}

class ToggleFlagDto {
  @ApiPropertyOptional({ example: true })
  @IsOptional()
  enabled?: boolean;

  @ApiPropertyOptional({ example: 50, description: 'Percentage for PERCENTAGE type flags (0-100)' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  percentage?: number;

  @ApiPropertyOptional({ type: [String], description: 'Allowed org IDs for ALLOWLIST type' })
  @IsOptional()
  @IsString({ each: true })
  allowList?: string[];
}

@ApiTags('Admin')
@ApiBearerAuth('JWT')
@UseGuards(JwtAuthGuard, AdminGuard)
@Controller('admin')
export class AdminController {
  constructor(private readonly admin: AdminService) {}

  // ─── Waitlist ──────────────────────────────────────────────────────────────

  @Get('waitlist')
  @ApiOperation({ summary: 'List waitlist entries' })
  @ApiQuery({ name: 'status', required: false, enum: ['PENDING', 'INVITED', 'REGISTERED', 'REJECTED'] })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'offset', required: false, type: Number })
  getWaitlist(
    @Query('status') status?: string,
    @Query('limit', new DefaultValuePipe(50), ParseIntPipe) limit?: number,
    @Query('offset', new DefaultValuePipe(0), ParseIntPipe) offset?: number,
  ) {
    return this.admin.getWaitlist(status, limit, offset);
  }

  @Get('waitlist/stats')
  @ApiOperation({ summary: 'Waitlist stats (total, invited, registered, pending)' })
  getWaitlistStats() {
    return this.admin.getWaitlistStats();
  }

  @Post('waitlist/:id/invite')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Invite a specific waitlist entry' })
  inviteOne(@Param('id') id: string) {
    return this.admin.inviteOne(id);
  }

  @Post('waitlist/bulk-invite')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Bulk-invite N pending users from top of waitlist' })
  bulkInvite(@Body() dto: BulkInviteDto) {
    return this.admin.bulkInvite(dto.count);
  }

  // ─── Feature Flags ─────────────────────────────────────────────────────────

  @Get('feature-flags')
  @ApiOperation({ summary: 'List all feature flags' })
  getFlags() {
    return this.admin.getFlags();
  }

  @Patch('feature-flags/:key')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Update a feature flag' })
  updateFlag(@Param('key') key: string, @Body() dto: ToggleFlagDto) {
    return this.admin.updateFlag(key, dto);
  }

  // ─── Users ─────────────────────────────────────────────────────────────────

  @Get('users')
  @ApiOperation({ summary: 'List users with org memberships' })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'offset', required: false, type: Number })
  getUsers(
    @Query('limit', new DefaultValuePipe(50), ParseIntPipe) limit?: number,
    @Query('offset', new DefaultValuePipe(0), ParseIntPipe) offset?: number,
  ) {
    return this.admin.getUsers(limit, offset);
  }

  @Get('stats')
  @ApiOperation({ summary: 'Platform-wide stats' })
  getStats() {
    return this.admin.getPlatformStats();
  }
}
