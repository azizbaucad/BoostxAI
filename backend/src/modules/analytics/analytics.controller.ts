import { Controller, Get, Post, Param, Query, UseGuards, Res } from "@nestjs/common";
import type { Response } from "express";
import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery } from "@nestjs/swagger";
import { AnalyticsService } from "./analytics.service";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { OrgMemberGuard } from "../../common/guards/org-member.guard";

@ApiTags("analytics")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, OrgMemberGuard)
@Controller({ path: "brands/:brandId/analytics", version: "1" })
export class AnalyticsController {
  constructor(private readonly analytics: AnalyticsService) {}

  @Get("dashboard")
  @ApiOperation({ summary: "Dashboard KPIs" })
  @ApiQuery({ name: "days", required: false, type: Number, description: "1–365" })
  getDashboard(@Param("brandId") brandId: string, @Query("days") days?: string) {
    const parsedDays = days ? parseInt(days, 10) : 7;
    const safeDays = Number.isNaN(parsedDays) ? 7 : parsedDays;
    return this.analytics.getDashboardMetrics(brandId, safeDays);
  }

  @Get("top-content")
  @ApiOperation({ summary: "Top performing content" })
  getTopContent(@Param("brandId") brandId: string) {
    return this.analytics.getTopContent(brandId);
  }

  @Post("sync")
  @ApiOperation({ summary: "Sync metrics from X API" })
  sync(@Param("brandId") brandId: string) {
    return this.analytics.syncFromX(brandId);
  }

  @Get("export")
  @ApiOperation({ summary: "Export analytics as CSV" })
  @ApiQuery({ name: "days", required: false, type: Number, description: "1–365 (default 30)" })
  async exportCsv(
    @Param("brandId") brandId: string,
    @Query("days") days: string | undefined,
    @Res() res: Response,
  ) {
    const parsedDays = days ? parseInt(days, 10) : 30;
    const safeDays = Number.isNaN(parsedDays) ? 30 : parsedDays;
    const csv = await this.analytics.exportAnalyticsToCsv(brandId, safeDays);
    const filename = `analytics-${brandId}-${new Date().toISOString().slice(0, 10)}.csv`;
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
    res.send(csv);
  }
}
