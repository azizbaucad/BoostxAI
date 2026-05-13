import { Controller, Get, Res, Headers, UnauthorizedException } from '@nestjs/common';
import { Response } from 'express';
import { ConfigService } from '@nestjs/config';
import { MetricsService } from './metrics.service';
import { ApiExcludeEndpoint } from '@nestjs/swagger';

@Controller()
export class MetricsController {
  constructor(
    private readonly metrics: MetricsService,
    private readonly config: ConfigService,
  ) {}

  @Get('metrics')
  @ApiExcludeEndpoint()
  async getMetrics(
    @Res() res: Response,
    @Headers('authorization') auth: string,
  ) {
    const user = this.config.get('METRICS_USER');
    const password = this.config.get('METRICS_PASSWORD');

    if (user && password) {
      const expected = `Basic ${Buffer.from(`${user}:${password}`).toString('base64')}`;
      if (auth !== expected) {
        res.setHeader('WWW-Authenticate', 'Basic realm="metrics"');
        throw new UnauthorizedException('Invalid metrics credentials');
      }
    }

    const data = await this.metrics.getMetrics();
    res.setHeader('Content-Type', 'text/plain; version=0.0.4');
    res.send(data);
  }
}
