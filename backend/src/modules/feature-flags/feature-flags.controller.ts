import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { FeatureFlagsService } from './feature-flags.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { OrgId } from '../../common/decorators/organization.decorator';
import { IsString, IsBoolean, IsOptional, IsEnum, IsInt, Min, Max, IsArray } from 'class-validator';
import { FeatureFlagType } from '@prisma/client';
import { ApiPropertyOptional, ApiProperty } from '@nestjs/swagger';

class UpsertFlagDto {
  @ApiProperty() @IsString() key: string;
  @ApiProperty() @IsString() name: string;
  @ApiPropertyOptional() @IsOptional() @IsString() description?: string;
  @ApiPropertyOptional({ enum: FeatureFlagType }) @IsOptional() @IsEnum(FeatureFlagType) type?: FeatureFlagType;
  @ApiProperty() @IsBoolean() enabled: boolean;
  @ApiPropertyOptional() @IsOptional() @IsInt() @Min(0) @Max(100) percentage?: number;
  @ApiPropertyOptional({ type: [String] }) @IsOptional() @IsArray() allowlist?: string[];
}

interface JwtPayload { sub: string; organizationId: string; }

@ApiTags('Feature Flags')
@Controller('flags')
export class FeatureFlagsController {
  constructor(private readonly flags: FeatureFlagsService) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT')
  @ApiOperation({ summary: 'List all feature flags' })
  async getAll() {
    return this.flags.getAll();
  }

  @Get('check/:key')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT')
  @ApiOperation({ summary: 'Check if a feature flag is enabled for the current org' })
  async check(
    @Param('key') key: string,
    @CurrentUser() user: JwtPayload,
    @OrgId() orgId: string,
  ) {
    const enabled = await this.flags.isEnabled(key, { organizationId: orgId, userId: user.sub });
    return { key, enabled };
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT')
  @ApiOperation({ summary: 'Create or update a feature flag (admin)' })
  async upsert(@Body() dto: UpsertFlagDto) {
    return this.flags.upsert(dto);
  }

  @Post(':key/toggle')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT')
  @ApiOperation({ summary: 'Toggle a feature flag on/off (admin)' })
  async toggle(@Param('key') key: string) {
    const enabled = await this.flags.toggle(key);
    return { key, enabled };
  }
}
