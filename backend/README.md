# BoostxAI Backend

NestJS 10 · Prisma 5 · tRPC 10 · BullMQ · LangGraph · Anthropic SDK

---

## Architecture

```
src/
├── main.ts                        # Bootstrap (Winston, Helmet, CORS, tRPC)
├── app.module.ts                  # Root module (middleware pipeline)
│
├── prisma/                        # PrismaService (global)
│
├── common/
│   ├── services/
│   │   └── encryption.service.ts  # AES-256-GCM token encryption
│   ├── middleware/
│   │   ├── correlation-id.ts      # x-correlation-id header injection
│   │   └── request-logger.ts      # Structured HTTP request logging
│   ├── guards/
│   │   └── jwt-auth.guard.ts
│   ├── decorators/
│   │   ├── current-user.ts        # @CurrentUser() → userId string
│   │   └── organization.ts        # @OrgId() → x-organization-id header
│   ├── filters/
│   │   └── http-exception.filter.ts
│   └── logger/
│       └── logger.config.ts       # Winston (dev: colorize, prod: JSON)
│
├── modules/
│   ├── auth/                      # JWT + X OAuth2, sessions, register/login
│   ├── brand/                     # Brand CRUD, BrandVoice, plan quotas
│   ├── content/                   # AI generation (stream SSE + LangGraph)
│   ├── publisher/                 # X API v2 tweet/thread, scheduler cron
│   ├── analytics/                 # KPIs, X sync, top content
│   └── viral-score/               # 9-factor scoring (architecture weights)
│
├── ai/
│   ├── agents/
│   │   └── content-orchestrator.ts  # LangGraph: generate→evaluate→refine→finalize
│   └── brand-safety/
│       └── brand-safety.service.ts  # 5-layer safety check (SAFE/CAUTION/BLOCKED)
│
├── queue/
│   ├── queue.constants.ts           # Queue/job name constants
│   ├── publish.processor.ts         # BullMQ publish queue processor
│   ├── analytics-fetch.processor.ts # BullMQ analytics-fetch processor
│   └── queue.module.ts              # Registers all 5 queues
│
└── trpc/
    ├── trpc.service.ts              # initTRPC, context (JWT), procedures
    └── trpc.router.ts               # Full router: auth/brand/content/analytics/viralScore/generate
```

---

## Multi-tenancy

Every request must include the `x-organization-id` header (resolved by the `@OrgId()` decorator). All service methods receive `organizationId` as their first parameter and filter data accordingly. Prisma queries always include `organizationId` in the `where` clause — no cross-tenant data leakage is possible at the ORM level.

**RBAC roles:** `OWNER` → `ADMIN` → `EDITOR` → `VIEWER`

---

## Security

| Layer | Implementation |
|---|---|
| Auth | JWT (7d) + refresh token (30d, httpOnly cookie) |
| X tokens | AES-256-GCM encrypted via `EncryptionService` (set `ENCRYPTION_KEY`) |
| Rate limiting | 100 req/min per IP via `ThrottlerGuard` (global) |
| Input validation | `ValidationPipe` with `whitelist: true, forbidNonWhitelisted: true` |
| CORS | Restricted to `FRONTEND_URL` with credentials |
| Helmet | Security headers (CSP disabled in dev) |
| Audit log | Every destructive action logged to `AuditLog` table |

---

## Queues (BullMQ)

| Queue | Concurrency | Purpose |
|---|---|---|
| `content-generation` | 10 | AI generation jobs |
| `publish` | 5 | X API publication (retry 3× exponential) |
| `analytics-fetch` | 20 | Metrics sync from X API |
| `brand-safety-check` | 15 | Pre-publication safety verification |
| `trend-scan` | 5 | Trending topics monitoring |

---

## Viral Score Engine

9-factor model aligned with architecture spec:

| Factor | Weight | Implementation |
|---|---|---|
| Emotion trigger | 22% | Keyword + emoji pattern matching |
| Hook quality | 18% | First line analysis (openers, length) |
| Trend alignment | 15% | African tech/fintech keyword matching |
| Brand voice | 12% | Baseline 75 (context-aware in prod) |
| Optimal length | 10% | Word count + sentence avg length |
| Media recommendation | 8% | Visual hint detection |
| Hashtag reach | 7% | Hashtag count optimization (1-3 = 90) |
| Timing | 5% | Baseline 75 (live X data in prod) |
| Audience fit | 3% | Baseline 70 (historical data in prod) |

---

## AI Content Generation

Two modes:

**Streaming SSE** (default) — Real-time token streaming via `POST /v1/brands/:id/content/generate`
- Anthropic SDK stream → SSE chunks to frontend
- Post-stream: BrandSafety + ViralScore calculated and persisted

**LangGraph Orchestrated** (`useOrchestrator: true`) — Multi-step refinement
- `generate → evaluate → refine (if score < 65) → finalize`
- Returns full result JSON (not streaming)
- Also available via tRPC `generate.orchestrate`

---

## API Endpoints

### REST (versioned `/v1/`)

```
POST   /v1/auth/register
POST   /v1/auth/login
POST   /v1/auth/refresh
POST   /v1/auth/logout
GET    /v1/auth/me
GET    /v1/auth/x                    # Initiate X OAuth2
GET    /v1/auth/x/callback

GET    /v1/brands
POST   /v1/brands
GET    /v1/brands/:id
PATCH  /v1/brands/:id
DELETE /v1/brands/:id
GET    /v1/brands/:id/voice
PUT    /v1/brands/:id/voice

POST   /v1/brands/:brandId/content/generate   # SSE or orchestrated
GET    /v1/brands/:brandId/content
GET    /v1/brands/:brandId/content/:id
POST   /v1/brands/:brandId/content/:id/schedule
DELETE /v1/brands/:brandId/content/:id

POST   /v1/brands/:brandId/publish/:contentId/tweet
POST   /v1/brands/:brandId/publish/:contentId/thread
GET    /v1/brands/:brandId/publish/trends

GET    /v1/brands/:brandId/analytics/dashboard
GET    /v1/brands/:brandId/analytics/top-content
POST   /v1/brands/:brandId/analytics/sync
```

### tRPC (mounted at `/trpc`)

```
auth.me
brand.list / brand.get / brand.create / brand.updateVoice
content.list / content.get / content.schedule / content.delete
analytics.dashboard / analytics.topContent
viralScore.calculate (query) / viralScore.calculateAndSave (mutation)
generate.orchestrate (mutation)
```

Swagger docs available at `http://localhost:3001/api/docs` (dev only).

---

## Environment Variables

Copy `.env.example` to `.env` and fill in:

```bash
DATABASE_URL=postgresql://...
REDIS_HOST=localhost
REDIS_PORT=6379
JWT_SECRET=...
ENCRYPTION_KEY=...          # 32+ chars — CRITICAL for token security
ANTHROPIC_API_KEY=...
X_CLIENT_ID=...
X_CLIENT_SECRET=...
X_CALLBACK_URL=...
FRONTEND_URL=http://localhost:3000
```

---

## Getting Started

```bash
# Install dependencies
npm install

# Generate Prisma client
npm run db:generate

# Run migrations (requires running PostgreSQL)
npm run db:migrate

# Start dev server (requires Redis)
npm run start:dev

# Build for production
npm run build
```

**Prerequisites:** PostgreSQL 15+, Redis 7+
