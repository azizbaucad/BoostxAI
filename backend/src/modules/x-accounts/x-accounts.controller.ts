import { Controller, Get, Post, Delete, Patch, Body, Param, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { XAccountsService } from './x-accounts.service';
import { CreateOrgXAccountDto } from './dto/x-account.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { OrgMemberGuard } from '../../common/guards/org-member.guard';

@ApiTags('x-accounts')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, OrgMemberGuard)
@Controller({ path: 'orgs/:orgId/x-accounts', version: '1' })
export class XAccountsController {
  constructor(private readonly xAccounts: XAccountsService) {}

  @Get()
  @ApiOperation({ summary: 'List connected X accounts for organization' })
  list(@Param('orgId') orgId: string) {
    return this.xAccounts.list(orgId);
  }

  @Post()
  @ApiOperation({ summary: 'Connect a new X account to organization' })
  create(@Param('orgId') orgId: string, @Body() dto: CreateOrgXAccountDto) {
    return this.xAccounts.create(orgId, dto);
  }

  @Patch(':id/default')
  @ApiOperation({ summary: 'Set X account as default for organization' })
  setDefault(@Param('orgId') orgId: string, @Param('id') id: string) {
    return this.xAccounts.setDefault(orgId, id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Disconnect X account from organization' })
  remove(@Param('orgId') orgId: string, @Param('id') id: string) {
    return this.xAccounts.remove(orgId, id);
  }
}
