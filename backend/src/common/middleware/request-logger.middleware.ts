import { Injectable, NestMiddleware, Logger } from "@nestjs/common";
import type { Request, Response, NextFunction } from "express";
import { CORRELATION_ID_HEADER } from "./correlation-id.middleware";

@Injectable()
export class RequestLoggerMiddleware implements NestMiddleware {
  private readonly logger = new Logger("HTTP");

  use(req: Request, res: Response, next: NextFunction) {
    const { method, originalUrl } = req;
    const correlationId = req.headers[CORRELATION_ID_HEADER];
    const start = Date.now();

    res.on("finish", () => {
      const duration = Date.now() - start;
      const { statusCode } = res;
      const level = statusCode >= 500 ? "error" : statusCode >= 400 ? "warn" : "log";
      this.logger[level](
        `${method} ${originalUrl} ${statusCode} +${duration}ms`,
        { correlationId, method, url: originalUrl, status: statusCode, duration }
      );
    });

    next();
  }
}
