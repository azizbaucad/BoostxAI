import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';

export enum ReviewDecision {
  APPROVE = 'APPROVE',
  REJECT = 'REJECT',
  REQUEST_CHANGES = 'REQUEST_CHANGES',
}

export class ReviewContentDto {
  @IsEnum(ReviewDecision)
  decision: ReviewDecision;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  comment?: string;
}

export class SubmitForReviewDto {
  @IsOptional()
  @IsString()
  @MaxLength(500)
  note?: string;
}
