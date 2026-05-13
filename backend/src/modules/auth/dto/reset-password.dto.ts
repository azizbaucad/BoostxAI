import { IsString, MinLength, MaxLength, Matches } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ResetPasswordDto {
  @ApiProperty({ description: 'Token received by email' })
  @IsString()
  token: string;

  @ApiProperty({ minLength: 8, description: 'New password — min 8 chars, at least one number or special char' })
  @IsString()
  @MinLength(8)
  @MaxLength(128)
  @Matches(/^(?=.*[0-9!@#$%^&*])/, { message: 'Password must contain at least one number or special character' })
  newPassword: string;
}
