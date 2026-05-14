import { initSentry } from "./monitoring/sentry.config";
initSentry(); // must be called before any other import

import { NestFactory } from "@nestjs/core";
import { NestExpressApplication } from "@nestjs/platform-express";
import { join } from "path";
import { ValidationPipe, VersioningType } from "@nestjs/common";
import { SwaggerModule, DocumentBuilder } from "@nestjs/swagger";
import { ConfigService } from "@nestjs/config";
import { WINSTON_MODULE_NEST_PROVIDER } from "nest-winston";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { AppModule } from "./app.module";
import { TrpcRouter } from "./trpc/trpc.router";
import { GlobalExceptionFilter } from "./common/filters/http-exception.filter";

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    bufferLogs: true,
    rawBody: true, // required for Stripe webhook signature verification
  });

  // Use Winston as the global NestJS logger
  app.useLogger(app.get(WINSTON_MODULE_NEST_PROVIDER));

  const config = app.get(ConfigService);
  const isDev = config.get("NODE_ENV") !== "production";

  // Security headers
  app.use(helmet({
    contentSecurityPolicy: isDev ? false : undefined,
    crossOriginEmbedderPolicy: false,
  }));
  app.use(cookieParser());

  // CORS
  app.enableCors({
    origin: config.get("FRONTEND_URL", "http://localhost:3000"),
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "x-organization-id", "x-correlation-id"],
    exposedHeaders: ["x-correlation-id"],
  });

  // Global exception filter (uses Winston internally via Logger)
  app.useGlobalFilters(new GlobalExceptionFilter());

  // Global validation — whitelist strict to prevent over-posting attacks
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    })
  );

  // URI versioning — all routes prefixed /v1/
  app.enableVersioning({ type: VersioningType.URI, defaultVersion: "1" });

  // Swagger — dev always on, production gated by SWAGGER_ENABLED env var
  if (isDev || config.get("SWAGGER_ENABLED") === "true") {
    const doc = new DocumentBuilder()
      .setTitle("BoostxAI API")
      .setDescription(
        "## BoostxAI Public API\n\n" +
        "AI-powered X content platform for African brands.\n\n" +
        "**Authentication:** Use `Authorization: Bearer <access_token>` on all protected routes.\n\n" +
        "**Rate limits:** 100 req/min global, 5/min on auth endpoints.\n\n" +
        "**Versioning:** All routes are prefixed with `/v1/`.",
      )
      .setVersion("1.0")
      .setContact("BoostxAI Support", "https://boostxai.com", "api@boostxai.com")
      .setLicense("Proprietary", "https://boostxai.com/terms")
      .addServer(
        config.get("API_BASE_URL", "http://localhost:3001"),
        isDev ? "Development" : "Production",
      )
      .addBearerAuth({ type: "http", scheme: "bearer", bearerFormat: "JWT" }, "JWT")
      .addApiKey({ type: "apiKey", in: "header", name: "x-organization-id" }, "OrgId")
      .build();

    const document = SwaggerModule.createDocument(app, doc);
    SwaggerModule.setup("api/docs", app, document, {
      swaggerOptions: {
        persistAuthorization: true,
        docExpansion: "none",
        filter: true,
        tagsSorter: "alpha",
      },
      customSiteTitle: "BoostxAI API Docs",
    });

    // Machine-readable OpenAPI JSON — used for SDK generation (Speakeasy, Orval, etc.)
    const expressApp = app.getHttpAdapter().getInstance();
    expressApp.get("/api/openapi.json", (_req: unknown, res: { json: (d: unknown) => void }) => {
      res.json(document);
    });
  }

  // tRPC middleware (mounted before NestJS routes to avoid conflicts)
  const trpcRouter = app.get(TrpcRouter);
  trpcRouter.applyMiddleware(app.getHttpAdapter().getInstance());

  const port = config.get<number>("PORT", 3001);

  // Ensure uploads directory exists and serve uploaded media files from /uploads
  try {
    const fs = await import('fs');
    const uploadsDir = join(process.cwd(), 'uploads');
    if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });
    (app as unknown as NestExpressApplication).useStaticAssets(uploadsDir, {
      prefix: '/uploads/',
    });
  } catch (e) {
    // ignore if not running as express-backed app
  }

  await app.listen(port);

  const logger = app.get(WINSTON_MODULE_NEST_PROVIDER);
  logger.log(`BoostxAI API running on http://localhost:${port}`, "Bootstrap");
  logger.log(`Swagger docs: http://localhost:${port}/api/docs`, "Bootstrap");
}

bootstrap();
