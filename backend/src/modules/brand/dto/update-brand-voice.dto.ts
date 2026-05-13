import { IsString, IsOptional, IsArray, MaxLength, ArrayMaxSize } from "class-validator";
import { ApiPropertyOptional } from "@nestjs/swagger";

export class UpdateBrandVoiceDto {
  @ApiPropertyOptional({ example: "professional", maxLength: 50 })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  tone?: string;

  @ApiPropertyOptional({ type: [String], example: ["bold", "inspiring"], maxItems: 10 })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(10)
  @IsString({ each: true })
  personality?: string[];

  @ApiPropertyOptional({ type: [String], example: ["fintech", "Afrique"], maxItems: 30 })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(30)
  @IsString({ each: true })
  keywords?: string[];

  @ApiPropertyOptional({ type: [String], maxItems: 50 })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(50)
  @IsString({ each: true })
  forbidden?: string[];

  @ApiPropertyOptional({ type: [String], maxItems: 10 })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(10)
  @IsString({ each: true })
  examples?: string[];

  @ApiPropertyOptional({ example: "fr", maxLength: 5 })
  @IsOptional()
  @IsString()
  @MaxLength(5)
  language?: string;

  @ApiPropertyOptional({ maxLength: 2000 })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  systemPrompt?: string;
}
