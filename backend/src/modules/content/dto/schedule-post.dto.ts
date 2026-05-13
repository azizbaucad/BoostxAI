import { IsDateString } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import { BadRequestException } from "@nestjs/common";

export class SchedulePostDto {
  @ApiProperty({ example: "2026-05-11T18:30:00.000Z", description: "Must be a future date" })
  @IsDateString()
  @Transform(({ value }: { value: string }) => {
    const date = new Date(value);
    if (date <= new Date()) {
      throw new BadRequestException("scheduledAt must be a future date");
    }
    return value;
  })
  scheduledAt: string;
}
