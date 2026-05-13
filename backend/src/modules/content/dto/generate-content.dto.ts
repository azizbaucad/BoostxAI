import { IsString, IsOptional, IsBoolean, IsEnum } from "class-validator";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class GenerateContentDto {
  @ApiProperty({ example: "Les 5 raisons pour lesquelles Djamo révolutionne la fintech africaine" })
  @IsString()
  prompt: string;

  @ApiPropertyOptional({ enum: ["TWEET", "THREAD", "REPLY", "QUOTE"], default: "TWEET" })
  @IsOptional()
  @IsEnum(["TWEET", "THREAD", "REPLY", "QUOTE"])
  type?: "TWEET" | "THREAD" | "REPLY" | "QUOTE";

  @ApiPropertyOptional({ example: "inspirant" })
  @IsOptional()
  @IsString()
  tone?: string;

  @ApiPropertyOptional({ example: "entrepreneurs africains" })
  @IsOptional()
  @IsString()
  targetAudience?: string;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  includeHashtags?: boolean;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  includeEmojis?: boolean;

  @ApiPropertyOptional({
    default: false,
    description: "Use LangGraph multi-agent orchestrator for higher quality (non-streaming)",
  })
  @IsOptional()
  @IsBoolean()
  useOrchestrator?: boolean;
}
