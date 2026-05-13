import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsDateString, IsEnum, IsOptional, IsString, ValidateNested, ArrayMinSize, ArrayMaxSize } from 'class-validator';
import { Type } from 'class-transformer';
import { ContentType } from '@prisma/client';

export class BulkScheduleItemDto {
  @ApiProperty({ description: 'Tweet text or first tweet of thread' })
  @IsString()
  text: string;

  @ApiProperty({ example: '2026-06-01T10:00:00.000Z' })
  @IsDateString()
  scheduledAt: string;

  @ApiProperty({ enum: ContentType, default: 'TWEET' })
  @IsOptional()
  @IsEnum(ContentType)
  type?: ContentType;

  @ApiProperty({ description: 'Thread tweets (only for THREAD type)', type: [String], required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  threadTweets?: string[];
}

export class BulkScheduleDto {
  @ApiProperty({ type: [BulkScheduleItemDto], description: 'Max 50 items per batch' })
  @IsArray()
  @ValidateNested({ each: true })
  @ArrayMinSize(1)
  @ArrayMaxSize(50)
  @Type(() => BulkScheduleItemDto)
  items: BulkScheduleItemDto[];
}
