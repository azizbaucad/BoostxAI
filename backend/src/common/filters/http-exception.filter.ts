import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from "@nestjs/common";
import type { Response, Request } from "express";
import * as Sentry from "@sentry/node";
import { CORRELATION_ID_HEADER } from "../middleware/correlation-id.middleware";

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const res = ctx.getResponse<Response>();
    const req = ctx.getRequest<Request>();

    const status =
      exception instanceof HttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;

    const correlationId = req.headers[CORRELATION_ID_HEADER] as string | undefined;

    const message =
      exception instanceof HttpException
        ? exception.getResponse()
        : "Internal server error";

    if (status >= 500) {
      const sanitizedMessage = exception instanceof Error
        ? exception.message.replace(/Bearer\s+\S+/gi, "Bearer [REDACTED]")
        : String(exception);

      this.logger.error(
        `[${correlationId ?? "no-cid"}] ${req.method} ${req.path} → ${status}: ${sanitizedMessage}`
      );

      // Capture in Sentry — enrich with request context
      Sentry.withScope((scope) => {
        scope.setTag("correlation_id", correlationId ?? "none");
        scope.setTag("http.method", req.method);
        scope.setTag("http.path", req.path);
        scope.setTag("http.status", String(status));
        scope.setExtra("body", req.body);
        if (exception instanceof Error) {
          Sentry.captureException(exception);
        } else {
          Sentry.captureMessage(sanitizedMessage, "error");
        }
      });
    } else if (status >= 400) {
      this.logger.warn(
        `[${correlationId ?? "no-cid"}] ${req.method} ${req.path} → ${status}`
      );
    }

    res.status(status).json({
      statusCode: status,
      correlationId,
      message: typeof message === "object" ? message : { error: message },
      timestamp: new Date().toISOString(),
      path: req.path,
    });
  }
}
