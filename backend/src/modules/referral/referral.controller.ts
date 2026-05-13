import { Controller, Get, Post, Body, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { IsString, MinLength } from 'class-validator';
import { ReferralService } from './referral.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser, JwtUser } from '../../common/decorators/current-user.decorator';

class ApplyCodeDto {
  @IsString()
  @MinLength(4)
  code: string;
}

@ApiTags('referral')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller({ path: 'referral', version: '1' })
export class ReferralController {
  constructor(private readonly referral: ReferralService) {}

  @Get('code')
  @ApiOperation({ summary: 'Get or create personal referral code + stats' })
  getMyCode(@CurrentUser() user: JwtUser) {
    return this.referral.getOrCreateCode(user.sub);
  }

  @Get('list')
  @ApiOperation({ summary: 'List all referrals I sent' })
  list(@CurrentUser() user: JwtUser) {
    return this.referral.listReferrals(user.sub);
  }

  @Post('apply')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Apply a referral code (called on signup)' })
  async apply(@CurrentUser() user: JwtUser, @Body() dto: ApplyCodeDto): Promise<void> {
    await this.referral.applyReferralCode(dto.code, user.sub);
  }
}
