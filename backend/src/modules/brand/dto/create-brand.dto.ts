import { IsString, IsOptional, IsUrl, MaxLength, MinLength } from "class-validator";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class CreateBrandDto {
  @ApiProperty({ example: "Djamo", minLength: 2, maxLength: 80 })
  @IsString()
  @MinLength(2)
  @MaxLength(80)
  name: string;

  @ApiPropertyOptional({ example: "djamo_sn", maxLength: 50 })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  handle?: string;

  @ApiPropertyOptional({ example: "Fintech", maxLength: 60 })
  @IsOptional()
  @IsString()
  @MaxLength(60)
  industry?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUrl()
  @MaxLength(500)
  logoUrl?: string;

  @ApiPropertyOptional({ example: "#F59E0B", maxLength: 9 })
  @IsOptional()
  @IsString()
  @MaxLength(9)
  colorPrimary?: string;
}
