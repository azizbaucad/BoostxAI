import {
  Controller, Get, Post, Patch, Delete, Body, Param,
  UseGuards, HttpCode, HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { OutboundWebhooksService } from './outbound-webhooks.service';
import { CreateWebhookDto, UpdateWebhookDto } from './dto/webhook.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { OrgMemberGuard } from '../../common/guards/org-member.guard';

@ApiTags('webhooks-outbound')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, OrgMemberGuard)
@Controller({ path: 'orgs/:orgId/webhooks', version: '1' })
export class OutboundWebhooksController {
  constructor(private readonly webhooks: OutboundWebhooksService) {}

  @Get()
  @ApiOperation({ summary: 'List outbound webhooks for organization' })
  list(@Param('orgId') orgId: string) {
    return this.webhooks.list(orgId);
  }

  @Post()
  @ApiOperation({ summary: 'Register a new outbound webhook' })
  create(@Param('orgId') orgId: string, @Body() dto: CreateWebhookDto) {
    return this.webhooks.create(orgId, dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update webhook config or enable/disable' })
  update(@Param('orgId') orgId: string, @Param('id') id: string, @Body() dto: UpdateWebhookDto) {
    return this.webhooks.update(orgId, id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete outbound webhook' })
  delete(@Param('orgId') orgId: string, @Param('id') id: string) {
    return this.webhooks.delete(orgId, id);
  }

  @Get(':id/deliveries')
  @ApiOperation({ summary: 'List recent delivery logs for a webhook' })
  deliveries(@Param('orgId') orgId: string, @Param('id') id: string) {
    return this.webhooks.getDeliveries(orgId, id);
  }

  @Post(':id/test')
  @ApiOperation({ summary: 'Send a test ping to the webhook URL' })
  test(@Param('orgId') orgId: string, @Param('id') id: string) {
    return this.webhooks.testWebhook(orgId, id);
  }
}
