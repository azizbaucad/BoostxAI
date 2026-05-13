import * as Sentry from '@sentry/node';

const SENSITIVE_HEADERS = ['authorization', 'cookie', 'x-api-key', 'stripe-signature'];

export function initSentry(): void {
  const dsn = process.env.SENTRY_DSN;
  if (!dsn) return;

  Sentry.init({
    dsn,
    environment: process.env.SENTRY_ENVIRONMENT || process.env.NODE_ENV || 'development',
    tracesSampleRate: parseFloat(process.env.SENTRY_TRACES_SAMPLE_RATE || '0.1'),
    beforeSend(event) {
      // Strip sensitive headers from all events
      if (event.request?.headers) {
        const sanitized: Record<string, string> = {};
        for (const [key, val] of Object.entries(event.request.headers)) {
          sanitized[key] = SENSITIVE_HEADERS.includes(key.toLowerCase())
            ? '[Filtered]'
            : (val as string);
        }
        event.request.headers = sanitized;
      }
      return event;
    },
  });
}

export function captureException(error: Error, context?: Record<string, unknown>): void {
  Sentry.withScope((scope) => {
    if (context) scope.setExtras(context);
    Sentry.captureException(error);
  });
}

export function setRequestUser(id: string, email: string): void {
  Sentry.setUser({ id, email });
}

export function clearUser(): void {
  Sentry.setUser(null);
}
