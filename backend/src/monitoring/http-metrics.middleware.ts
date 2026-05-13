import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { MetricsService } from './metrics.service';

@Injectable()
export class HttpMetricsMiddleware implements NestMiddleware {
  constructor(private readonly metrics: MetricsService) {}

  use(req: Request, res: Response, next: NextFunction): void {
    const start = Date.now();
    const route = req.route?.path || req.path;

    res.on('finish', () => {
      const duration = (Date.now() - start) / 1000;
      const labels = { method: req.method, route };

      this.metrics.httpRequestTotal.inc({
        ...labels,
        status_code: String(res.statusCode),
      });
      this.metrics.httpRequestDuration.observe(labels, duration);

      if (res.statusCode >= 500) {
        this.metrics.httpRequestErrors.inc(labels);
      }
    });

    next();
  }
}
