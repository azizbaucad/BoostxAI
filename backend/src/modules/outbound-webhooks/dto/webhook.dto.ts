import { IsString, IsUrl, IsArray, IsEnum, IsOptional, IsBoolean, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export enum WebhookEvent {
  CONTENT_PUBLISHED = 'CONTENT_PUBLISHED',
  CONTENT_GENERATED = 'CONTENT_GENERATED',
  VIRAL_SCORE_HIGH = 'VIRAL_SCORE_HIGH',
  INVOICE_PAID = 'INVOICE_PAID',
  TEAM_MEMBER_JOINED = 'TEAM_MEMBER_JOINED',
}

export class CreateWebhookDto {
  @ApiProperty({ example: 'Zapier — Publish notif' })
  @IsString()
  @MaxLength(100)
  name: string;

  @ApiProperty({ example: 'https://hooks.zapier.com/hooks/catch/xxx/yyy/' })
  @IsUrl({ require_tld: true, protocols: ['https'] })
  url: string;

  @ApiProperty({ enum: WebhookEvent, isArray: true })
  @IsArray()
  @IsEnum(WebhookEvent, { each: true })
  events: WebhookEvent[];
}

export class UpdateWebhookDto {
  @IsString()
  @MaxLength(100)
  @IsOptional()
  name?: string;

  @IsUrl({ require_tld: true, protocols: ['https'] })
  @IsOptional()
  url?: string;

  @IsArray()
  @IsEnum(WebhookEvent, { each: true })
  @IsOptional()
  events?: WebhookEvent[];

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}
