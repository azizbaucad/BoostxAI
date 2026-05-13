import {
  Controller, Post, Get, Body, Param, Query, HttpCode, HttpStatus, UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { WaitlistService } from './waitlist.service';
import { JoinWaitlistDto, ValidateInviteCodeDto, BulkInviteDto } from './dto/waitlist.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@ApiTags('Waitlist')
@Controller('waitlist')
export class WaitlistController {
  constructor(private readonly waitlist: WaitlistService) {}

  @Post('join')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Join the beta waitlist' })
  async join(@Body() dto: JoinWaitlistDto) {
    return this.waitlist.join(dto);
  }

  @Post('validate-code')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Validate a beta invite code' })
  async validateCode(@Body() dto: ValidateInviteCodeDto) {
    return this.waitlist.validateInviteCode(dto.code);
  }

  // ── Admin endpoints (JWT required) ─────────────────────────────────────────

  @Get('stats')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT')
  @ApiOperation({ summary: 'Get waitlist statistics (admin)' })
  async getStats() {
    return this.waitlist.getStats();
  }

  @Get('pending')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT')
  @ApiOperation({ summary: 'List pending waitlist entries (admin)' })
  async listPending(
    @Query('limit') limit = 50,
    @Query('offset') offset = 0,
  ) {
    return this.waitlist.listPending(Number(limit), Number(offset));
  }

  @Post(':id/invite')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Send invite to a waitlist entry (admin)' })
  async invite(@Param('id') id: string) {
    const code = await this.waitlist.invite(id);
    return { code, message: 'Invite code generated. Send it via email.' };
  }

  @Post('bulk-invite')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Bulk invite N waitlist entries (admin)' })
  async bulkInvite(@Body() dto: BulkInviteDto) {
    const codes = await this.waitlist.bulkInvite(dto.count);
    return { invited: codes.length, codes };
  }
}
