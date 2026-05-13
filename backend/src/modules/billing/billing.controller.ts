import {
  Controller, Post, Get, Body, UseGuards, HttpCode, HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { OrgMemberGuard } from '../../common/guards/org-member.guard';
import { CurrentUser, JwtUser } from '../../common/decorators/current-user.decorator';
import { Organization } from '../../common/decorators/organization.decorator';
import { BillingService } from './billing.service';
import { CreateCheckoutDto, CreatePortalDto } from './dto/create-checkout.dto';
import { ConfigService } from '@nestjs/config';

@ApiTags('Billing')
@ApiBearerAuth('JWT')
@UseGuards(JwtAuthGuard, OrgMemberGuard)
@Controller('billing')
export class BillingController {
  constructor(
    private readonly billing: BillingService,
    private readonly config: ConfigService,
  ) {}

  @Post('checkout')
  @ApiOperation({ summary: 'Create Stripe checkout session and return redirect URL' })
  async createCheckout(
    @CurrentUser() user: JwtUser,
    @Organization() orgId: string,
    @Body() dto: CreateCheckoutDto,
  ) {
    const frontendUrl = this.config.get('FRONTEND_URL', 'http://localhost:3000');
    const successUrl = dto.successUrl || `${frontendUrl}/billing?success=1`;
    const cancelUrl = dto.cancelUrl || `${frontendUrl}/billing?canceled=1`;

    const url = await this.billing.createCheckoutSession(
      orgId,
      user.email,
      '',
      dto.plan,
      successUrl,
      cancelUrl,
    );

    return { url };
  }

  @Post('portal')
  @ApiOperation({ summary: 'Open Stripe customer self-service portal' })
  async createPortal(
    @Organization() orgId: string,
    @Body() dto: CreatePortalDto,
  ) {
    const frontendUrl = this.config.get('FRONTEND_URL', 'http://localhost:3000');
    const returnUrl = dto.returnUrl || `${frontendUrl}/billing`;
    const url = await this.billing.createPortalSession(orgId, returnUrl);
    return { url };
  }

  @Get('subscription')
  @ApiOperation({ summary: 'Get active subscription details' })
  async getSubscription(@Organization() orgId: string) {
    return this.billing.getCurrentSubscription(orgId);
  }

  @Get('credits')
  @ApiOperation({ summary: 'Get AI credit balance and usage' })
  async getCredits(@Organization() orgId: string) {
    return this.billing.getCreditBalance(orgId);
  }
}
