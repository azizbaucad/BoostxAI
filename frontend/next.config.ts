import type { NextConfig } from "next";
import path from "path";
import { withSentryConfig } from "@sentry/nextjs";

const isDev = process.env.NODE_ENV === "development";

const securityHeaders = [
  {
    key: "X-DNS-Prefetch-Control",
    value: "on",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  {
    key: "X-Frame-Options",
    value: "SAMEORIGIN",
  },
  {
    key: "X-Content-Type-Options",
    value: "nosniff",
  },
  {
    key: "Referrer-Policy",
    value: "strict-origin-when-cross-origin",
  },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
  ...(isDev
    ? []
    : [
        {
          key: "Content-Security-Policy",
          value: [
            "default-src 'self'",
            "script-src 'self' 'unsafe-eval' 'unsafe-inline' https://js.stripe.com https://cdn.jsdelivr.net https://app.posthog.com https://eu.posthog.com",
            "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
            "font-src 'self' https://fonts.gstatic.com",
            "img-src 'self' data: https: blob:",
            "frame-src https://js.stripe.com https://hooks.stripe.com",
            "connect-src 'self' https://api.stripe.com https://app.posthog.com https://eu.posthog.com https://*.sentry.io wss:",
            "worker-src 'self' blob:",
          ]
            .join("; ")
            .replace(/\n/g, ""),
        },
      ]),
];

const nextConfig: NextConfig = {
  output: 'standalone',

  turbopack: {
    root: path.resolve(__dirname),
  },

  devIndicators: {
    position: 'top-right',
  },

  async rewrites() {
    const backend = process.env.BACKEND_URL ?? 'http://localhost:3001';
    return [
      // Explicit /v1/ paths — forwarded as-is
      {
        source: '/api/v1/:path*',
        destination: `${backend}/v1/:path*`,
      },
      // Health endpoints — backend serves these without the /v1/ prefix
      {
        source: '/api/health',
        destination: `${backend}/health`,
      },
      {
        source: '/api/health/:path*',
        destination: `${backend}/health/:path*`,
      },
      // All other /api/* paths — add /v1/ prefix (waitlist, flags, team, …)
      {
        source: '/api/:path*',
        destination: `${backend}/v1/:path*`,
      },
    ];
  },

  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
    ];
  },

  images: {
    remotePatterns: [
      { protocol: "https", hostname: "pbs.twimg.com" },
      { protocol: "https", hostname: "abs.twimg.com" },
    ],
  },

  experimental: {
    serverActions: {
      allowedOrigins: [
        "localhost:3000",
        process.env.NEXT_PUBLIC_APP_URL ?? "",
      ].filter(Boolean),
    },
  },

  logging: {
    fetches: { fullUrl: isDev },
  },
};

// In dev, Sentry's webpack plugin conflicts with Turbopack and generates
// terminal noise + triggers Windows Defender via rapid temp file creation.
// Sentry SDK is also disabled in dev (see sentry.client.config.ts).
export default isDev
  ? nextConfig
  : withSentryConfig(nextConfig, {
      silent: true,
      org: process.env.SENTRY_ORG,
      project: process.env.SENTRY_PROJECT,
      widenClientFileUpload: true,
      hideSourceMaps: true,
      disableLogger: true,
      automaticVercelMonitors: false,
    });
