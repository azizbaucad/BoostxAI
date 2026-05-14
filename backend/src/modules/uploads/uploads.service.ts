import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { extname } from 'path';

@Injectable()
export class UploadsService {
  private readonly logger = new Logger(UploadsService.name);
  private readonly client: S3Client;
  private readonly bucket: string;
  private readonly region: string;

  constructor(private readonly config: ConfigService) {
    this.bucket = this.config.get<string>('S3_BUCKET') || '';
    this.region = this.config.get<string>('S3_REGION') || this.config.get<string>('AWS_REGION') || 'us-east-1';

    // Credentials are picked up from env by default (AWS_ACCESS_KEY_ID / AWS_SECRET_ACCESS_KEY)
    this.client = new S3Client({
      region: this.region,
    });
  }

  async presignFiles(brandId: string, files: { name: string; contentType: string }[]) {
    const results: Array<{ key: string; url: string; publicUrl: string }> = [];

    for (const f of files) {
      const ext = extname(f.name) || '';
      const key = `${brandId}/${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;

      const cmd = new PutObjectCommand({
        Bucket: this.bucket,
        Key: key,
        ContentType: f.contentType,
        ACL: 'public-read',
      });

      const url = await getSignedUrl(this.client, cmd, { expiresIn: 900 });

      const publicUrl = `https://${this.bucket}.s3.${this.region}.amazonaws.com/${key}`;
      results.push({ key, url, publicUrl });
    }

    return results;
  }
}
