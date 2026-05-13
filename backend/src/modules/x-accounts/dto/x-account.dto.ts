import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, IsBoolean, IsArray, MaxLength } from 'class-validator';

export class CreateOrgXAccountDto {
  @ApiProperty({ description: 'Twitter user ID' })
  @IsString()
  xAccountId: string;

  @ApiProperty()
  @IsString()
  @MaxLength(64)
  xUsername: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(128)
  xDisplayName?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  xAvatarUrl?: string;

  @ApiPropertyOptional({ description: 'Human label for this account slot' })
  @IsOptional()
  @IsString()
  @MaxLength(64)
  label?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isDefault?: boolean;

  @ApiProperty({ description: 'Encrypted access token (encrypted by client via EncryptionService)' })
  @IsString()
  accessTokenEnc: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  refreshTokenEnc?: string;

  @ApiPropertyOptional()
  @IsOptional()
  tokenExpiresAt?: string;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  scope?: string[];
}
