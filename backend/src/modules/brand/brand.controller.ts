import { Controller, Get, Post, Put, Delete, Patch, Body, Param, UseGuards } from "@nestjs/common";
import { ApiTags, ApiBearerAuth, ApiOperation } from "@nestjs/swagger";
import { BrandService } from "./brand.service";
import { CreateBrandDto } from "./dto/create-brand.dto";
import { UpdateBrandVoiceDto } from "./dto/update-brand-voice.dto";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { OrgMemberGuard } from "../../common/guards/org-member.guard";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { OrgId } from "../../common/decorators/organization.decorator";

@ApiTags("brands")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, OrgMemberGuard)
@Controller({ path: "brands", version: "1" })
export class BrandController {
  constructor(private readonly brand: BrandService) {}

  @Get()
  @ApiOperation({ summary: "List brands for organization" })
  list(@OrgId() orgId: string) {
    return this.brand.getBrands(orgId);
  }

  @Post()
  @ApiOperation({ summary: "Create new brand" })
  create(@OrgId() orgId: string, @Body() dto: CreateBrandDto) {
    return this.brand.createBrand(orgId, dto);
  }

  @Get(":id")
  @ApiOperation({ summary: "Get brand details" })
  get(@Param("id") id: string, @OrgId() orgId: string) {
    return this.brand.getBrand(id, orgId);
  }

  @Patch(":id")
  @ApiOperation({ summary: "Update brand" })
  update(@Param("id") id: string, @OrgId() orgId: string, @Body() dto: Partial<CreateBrandDto>) {
    return this.brand.updateBrand(id, orgId, dto);
  }

  @Delete(":id")
  @ApiOperation({ summary: "Soft-delete brand" })
  delete(@Param("id") id: string, @OrgId() orgId: string) {
    return this.brand.deleteBrand(id, orgId);
  }

  @Put(":id/voice")
  @ApiOperation({ summary: "Upsert brand voice configuration" })
  upsertVoice(@Param("id") id: string, @OrgId() orgId: string, @Body() dto: UpdateBrandVoiceDto) {
    return this.brand.upsertBrandVoice(id, orgId, dto);
  }

  @Get(":id/voice")
  @ApiOperation({ summary: "Get brand voice" })
  getVoice(@Param("id") id: string, @OrgId() orgId: string) {
    return this.brand.getBrandVoice(id, orgId);
  }
}
