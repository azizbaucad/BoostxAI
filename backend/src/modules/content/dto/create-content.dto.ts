import { IsString, IsOptional, IsEnum, IsArray } from "class-validator";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class CreateContentDto {
  @ApiProperty({ example: "Voici un post prêt à publier" })
  @IsString()
  text: string;

  @ApiPropertyOptional({ enum: ["TWEET", "THREAD", "REPLY", "QUOTE"], default: "TWEET" })
  @IsOptional()
  @IsEnum(["TWEET", "THREAD", "REPLY", "QUOTE"])
  type?: "TWEET" | "THREAD" | "REPLY" | "QUOTE";

  @ApiPropertyOptional({ example: "2026-06-01T18:30:00Z", description: "ISO datetime for scheduling. If present, content will be scheduled." })
  @IsOptional()
  @IsString()
  scheduledAt?: string;

  @ApiPropertyOptional({ type: ["string"], description: "Array of already-uploaded media URLs" })
  @IsOptional()
  @IsArray()
  mediaUrls?: string[];

  @ApiPropertyOptional({ type: ["string"], description: "Array of uploaded thumbnail URLs (video thumbnails)" })
  @IsOptional()
  @IsArray()
  mediaThumbUrls?: string[];
}

