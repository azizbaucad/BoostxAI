import { Controller, Post, Get, Param, UseGuards } from "@nestjs/common";
import { ApiTags, ApiBearerAuth, ApiOperation } from "@nestjs/swagger";
import { PublisherService } from "./publisher.service";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";

@ApiTags("publisher")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller({ path: "brands/:brandId/publish", version: "1" })
export class PublisherController {
  constructor(private readonly publisher: PublisherService) {}

  @Post(":contentId/tweet")
  @ApiOperation({ summary: "Publish content as tweet now" })
  publishTweet(@Param("brandId") brandId: string, @Param("contentId") contentId: string) {
    return this.publisher.publishTweet(contentId, brandId);
  }

  @Post(":contentId/thread")
  @ApiOperation({ summary: "Publish content as thread now" })
  publishThread(@Param("brandId") brandId: string, @Param("contentId") contentId: string) {
    return this.publisher.publishThread(contentId, brandId);
  }

  @Get("trends")
  @ApiOperation({ summary: "Get trending topics on X" })
  getTrends() {
    return this.publisher.getTrendingTopics();
  }
}
