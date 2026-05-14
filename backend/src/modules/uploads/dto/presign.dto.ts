import { IsArray, ValidateNested, IsString } from 'class-validator';
import { Type } from 'class-transformer';

class PresignFile {
  @IsString()
  name: string;

  @IsString()
  contentType: string;
}

export class PresignRequestDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PresignFile)
  files: PresignFile[];
}
