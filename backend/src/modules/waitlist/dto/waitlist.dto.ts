import { IsEmail, IsString, IsOptional, MinLength, MaxLength, IsInt, Min, Max } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class JoinWaitlistDto {
  @ApiProperty({ example: 'aminata@djamo.com' })
  @IsEmail()
  email: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(50)
  firstName?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(50)
  lastName?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(100)
  company?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  useCase?: string;

  @ApiPropertyOptional({ description: 'Referral code from existing user' })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  referralCode?: string;
}

export class ValidateInviteCodeDto {
  @ApiProperty()
  @IsString()
  @MinLength(8)
  code: string;
}

export class BulkInviteDto {
  @ApiProperty({ description: 'Number of waitlist entries to invite (1-100)' })
  @IsInt()
  @Min(1)
  @Max(100)
  count: number;
}
