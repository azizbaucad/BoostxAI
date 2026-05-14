import { Controller, Get, Post, Delete, Body, Param, Query, Res, UseGuards, BadRequestException, UseInterceptors, UploadedFiles } from "@nestjs/common";
import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery } from "@nestjs/swagger";
import type { Response } from "express";
import { ContentService } from "./content.service";
import { CreateContentDto } from "./dto/create-content.dto";
import { FileFieldsInterceptor } from "@nestjs/platform-express";
import { diskStorage } from "multer";
import type { Request } from "express";
import { extname } from "path";

import { GenerateContentDto } from "./dto/generate-content.dto";
import { SchedulePostDto } from "./dto/schedule-post.dto";
import { BulkScheduleDto } from "./dto/bulk-schedule.dto";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { OrgMemberGuard } from "../../common/guards/org-member.guard";
import { CreditGuard } from "../billing/credit-guard.service";
import { Organization } from "../../common/decorators/organization.decorator";

@ApiTags("content")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, OrgMemberGuard)
@Controller({ path: "brands/:brandId/content", version: "1" })
export class ContentController {
  constructor(private readonly content: ContentService) {}

  @Post("generate")
  @UseGuards(CreditGuard)
  @ApiOperation({ summary: "Generate content — streaming SSE or LangGraph orchestrated (useOrchestrator=true)" })
  async generate(
    @Param("brandId") brandId: string,
    @Organization() orgId: string,
    @Body() dto: GenerateContentDto,
    @Res() res: Response
  ) {
    if (dto.useOrchestrator) {
      const result = await this.content.generateWithOrchestrator(brandId, dto, orgId);
      return res.json(result);
    }
    await this.content.generateStream(brandId, dto, res, orgId);
  }

  @Post()
  @UseInterceptors(
    FileFieldsInterceptor(
      [{ name: 'media', maxCount: 12 }],
      {
        storage: diskStorage({
          destination: './uploads',
          filename: (_req: Request, file: Express.Multer.File, cb: (error: Error | null, filename: string) => void) => {
            const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}${extname(file.originalname)}`;
            cb(null, unique);
          },
        }),
      }
    )
  )
  @ApiOperation({ summary: 'Create content (with optional media & scheduling)' })
  async create(
    @Param('brandId') brandId: string,
    @Body() dto: CreateContentDto,
    @UploadedFiles() files: { media?: Express.Multer.File[] }
  ) {
    const mediaUrls = (files?.media ?? []).map((f) => `/uploads/${f.filename}`);
    const content = await this.content.createManualContent(brandId, {
      text: dto.text,
      type: dto.type,
      mediaUrls: [...(dto.mediaUrls ?? []), ...mediaUrls],
      scheduledAt: dto.scheduledAt ? new Date(dto.scheduledAt) : undefined,
    });
    return content;
  }

  // ── Static routes MUST precede ":id" — NestJS matches in declaration order ──

  @Get()
  @ApiOperation({ summary: "List content for brand" })
  list(
    @Param("brandId") brandId: string,
    @Query("status") status?: string,
    @Query("page") page = '1',
    @Query("pageSize") pageSize = '20',
  ) {
    const p = parseInt(page as unknown as string, 10) || 1;
    const ps = Math.min(parseInt(pageSize as unknown as string, 10) || 20, 100);
    return this.content.getContents(brandId, status, p, ps);
  }

  @Get("calendar")
  @ApiOperation({ summary: "Calendar view — scheduled content in date range" })
  @ApiQuery({ name: "from", example: "2026-06-01" })
  @ApiQuery({ name: "to", example: "2026-06-30" })
  calendar(
    @Param("brandId") brandId: string,
    @Query("from") from: string,
    @Query("to") to: string,
  ) {
    if (!from || !to) throw new BadRequestException("from and to query params are required");
    const fromDate = new Date(from);
    const toDate = new Date(to);
    if (isNaN(fromDate.getTime()) || isNaN(toDate.getTime())) throw new BadRequestException("Invalid date format");
    if (fromDate > toDate) throw new BadRequestException("from must be before to");
    return this.content.getCalendar(brandId, fromDate, toDate);
  }

  @Get("export")
  @ApiOperation({ summary: "Export content as CSV" })
  @ApiQuery({ name: "status", required: false, description: "Filter by content status" })
  async exportCsv(
    @Param("brandId") brandId: string,
    @Query("status") status: string | undefined,
    @Res() res: Response,
  ) {
    const csv = await this.content.exportToCsv(brandId, status);
    const filename = `content-${brandId}-${new Date().toISOString().slice(0, 10)}.csv`;
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
    res.send(csv);
  }

  @Post("bulk-schedule")
  @ApiOperation({ summary: "Bulk schedule up to 50 content items from JSON array" })
  bulkSchedule(@Param("brandId") brandId: string, @Body() dto: BulkScheduleDto) {
    return this.content.bulkSchedule(brandId, dto);
  }

  // ── Parameterized routes last ─────────────────────────────────────────────

  @Get(":id")
  @ApiOperation({ summary: "Get content details" })
  get(@Param("brandId") brandId: string, @Param("id") id: string) {
    return this.content.getContent(id, brandId);
  }

  @Post(":id/schedule")
  @ApiOperation({ summary: "Schedule content for publishing" })
  schedule(
    @Param("brandId") brandId: string,
    @Param("id") id: string,
    @Body() dto: SchedulePostDto
  ) {
    return this.content.schedulePost(id, brandId, new Date(dto.scheduledAt));
  }

  @Delete(":id")
  @ApiOperation({ summary: "Archive content" })
  delete(@Param("brandId") brandId: string, @Param("id") id: string) {
    return this.content.deleteContent(id, brandId);
  }
}
