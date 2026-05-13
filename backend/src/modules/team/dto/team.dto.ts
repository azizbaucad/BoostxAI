import { IsEmail, IsOptional, IsEnum, IsString, MinLength } from 'class-validator';
import { ApiPropertyOptional, ApiProperty } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';

export class CreateInviteCodeDto {
  @ApiPropertyOptional({ description: 'Restrict invite to specific email' })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional({ enum: UserRole, default: UserRole.EDITOR })
  @IsOptional()
  @IsEnum(UserRole)
  role?: UserRole;
}

export class AcceptInviteDto {
  @ApiProperty()
  @IsString()
  @MinLength(8)
  code: string;
}

export class UpdateRoleDto {
  @ApiProperty({ enum: UserRole })
  @IsEnum(UserRole)
  role: UserRole;
}
