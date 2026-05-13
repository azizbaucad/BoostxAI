import { IsEnum, IsOptional, IsString } from 'class-validator';
import { Plan } from '@prisma/client';

export class CreateCheckoutDto {
  @IsEnum(Plan)
  plan: Plan;

  @IsOptional()
  @IsString()
  successUrl?: string;

  @IsOptional()
  @IsString()
  cancelUrl?: string;
}

export class CreatePortalDto {
  @IsOptional()
  @IsString()
  returnUrl?: string;
}
