import * as Sentry from '@sentry/nextjs';

const isDev = process.env.NODE_ENV === 'development';

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  environment: process.env.NODE_ENV,
  enabled: !isDev,
  tracesSampleRate: 0.1,
  replaysSessionSampleRate: 0,
  replaysOnErrorSampleRate: 0,
  integrations: [],
  beforeSend(event) {
    if (event.breadcrumbs?.values) {
      const values = Array.from((event.breadcrumbs.values as any)()).map((b: any) => ({
        ...b,
        message: b.message?.replace(/Bearer\s[\w.-]+/g, 'Bearer [filtered]'),
      }));
      (event.breadcrumbs as any).values = values;
    }
    return event;
  },
});
