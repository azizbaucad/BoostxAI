import { Controller, Post, Body, UseGuards, Req } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { UploadsService } from './uploads.service';
import { PresignRequestDto } from './dto/presign.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@ApiTags('uploads')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller({ path: 'uploads', version: '1' })
export class UploadsController {
  constructor(private readonly uploads: UploadsService) {}

  @Post('presign')
  @ApiOperation({ summary: 'Get presigned URLs for direct S3 upload' })
  async presign(@Req() req: any, @Body() dto: PresignRequestDto) {
    // attempt to infer brandId from request context or token; fallback to header x-organization-id
    const brandId = req.headers['x-organization-id'] || req.user?.brandId || '1';
    const result = await this.uploads.presignFiles(brandId, dto.files);
    return result;
  }
}
