import { IsEmail, IsString, MinLength, MaxLength, IsOptional, Matches } from "class-validator";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class RegisterDto {
  @ApiProperty({ example: "user@example.com" })
  @IsEmail()
  @MaxLength(254)
  email: string;

  @ApiProperty({ minLength: 8, description: "Min 8 chars, at least one number or special char" })
  @IsString()
  @MinLength(8)
  @MaxLength(128)
  @Matches(/^(?=.*[0-9!@#$%^&*])/, {
    message: "Password must contain at least one number or special character",
  })
  password: string;

  @ApiPropertyOptional({ maxLength: 100 })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  name?: string;

  @ApiPropertyOptional({ maxLength: 100 })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  organizationName?: string;

  @ApiPropertyOptional({ description: 'Beta invite code (required during closed beta)', maxLength: 64 })
  @IsOptional()
  @IsString()
  @MaxLength(64)
  betaInviteCode?: string;
}
