# BoostxAI — Phase 3 Roadmap : Infrastructure, Billing & Scale

> **Périmètre :** Ce document couvre les étapes nécessaires pour passer d'un backend fonctionnel local
> (Phase 2 complète) à un produit SaaS en production, monétisable, scalable et observable.

---

## État de départ — Phase 2 Terminée

| Couche | État |
|---|---|
| Frontend Next.js 16 (17 pages, responsive, E2E 28/28) | ✅ |
| Backend NestJS 10 (auth, brand, content, analytics, viral score) | ✅ |
| Prisma multi-tenant schema (Postgres) | ✅ |
| LangGraph orchestrateur + Anthropic SDK | ✅ |
| BullMQ 5 queues (content-gen, publish, analytics, brand-safety, trend-scan) | ✅ |
| tRPC 10 (orgProcedure, superjson, batch links) | ✅ |
| Sécurité : AES-256-GCM, OrgMemberGuard, ReDoS-safe, Helmet, rate-limit | ✅ |
| Logging structuré Winston + correlation-id | ✅ |
| Health checks (@nestjs/terminus) | ✅ |
| Tests E2E Playwright (28/28 chromium) | ✅ |

---

## Étape 3.1 — Infrastructure Cloud (Semaine 1-2)

### 3.1.1 — Provisioning Postgresql (Production)

**Cible :** Neon.tech (Serverless Postgres) ou Supabase Postgres.

```
Plan minimal : Neon Pro
- Connexions pooled via PgBouncer (Neon built-in)
- Point-in-time recovery (PITR) 7 jours
- Branches de preview par PR (Neon branching)
```

**Actions :**
1. Créer une base `boostxai_prod` avec SSL obligatoire.
2. Migrer le schema : `npx prisma migrate deploy`
3. Configurer `DATABASE_URL` avec `?connection_limit=10&pool_timeout=20` (pgbouncer mode).
4. Activer `statement_timeout = 10s` côté Postgres pour éviter les requêtes bloquantes.

**Variable d'environnement à ajouter :**
```env
DATABASE_URL="postgresql://user:pass@host/boostxai_prod?sslmode=require&pgbouncer=true"
DIRECT_URL="postgresql://user:pass@host/boostxai_prod?sslmode=require"
```

### 3.1.2 — Redis (BullMQ + Cache)

**Cible :** Upstash Redis (serverless, pay-per-request) ou Redis Cloud.

```env
REDIS_HOST=xxx.upstash.io
REDIS_PORT=6380
REDIS_PASSWORD=<token>
REDIS_TLS=true
```

Mise à jour `app.module.ts` BullModule :
```typescript
redis: {
  host: config.get("REDIS_HOST"),
  port: config.get<number>("REDIS_PORT"),
  password: config.get("REDIS_PASSWORD"),
  tls: config.get("REDIS_TLS") === "true" ? {} : undefined,
}
```

### 3.1.3 — Déploiement Backend (Railway / Render / Fly.io)

**Cible recommandée :** Railway (Docker + auto-deploy depuis GitHub).

**`backend/Dockerfile`** à créer :
```dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/prisma ./prisma
ENV NODE_ENV=production
CMD ["node", "dist/main.js"]
```

**Railway configuration :**
- Build command : `npm run build`
- Start command : `node dist/main.js`
- Health check : `GET /health/ping`
- Auto-deploy : push sur `main` branch

### 3.1.4 — Déploiement Frontend (Vercel)

```bash
vercel --prod
```

**Variables Vercel :**
```env
NEXT_PUBLIC_API_URL=https://api.boostxai.com
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
```

**next.config.ts** — ajouter rewrite :
```typescript
async rewrites() {
  return [{ source: "/api/:path*", destination: `${process.env.NEXT_PUBLIC_API_URL}/:path*` }];
}
```

---

## Étape 3.2 — Stripe Billing (Semaine 2-3)

### 3.2.1 — Modèle de prix

| Plan | Prix | Crédits/mois | Limites |
|---|---|---|---|
| Starter | 29€/mois | 500 | 1 brand, 1 X account |
| Growth | 79€/mois | 2 000 | 3 brands, 3 X accounts |
| Scale | 199€/mois | 10 000 | 10 brands, illimité X |
| Enterprise | Sur devis | Illimité | Custom SLA |

### 3.2.2 — Intégration Stripe

**Installation :**
```bash
npm install stripe @nestjs/stripe
```

**`backend/src/modules/billing/billing.module.ts`** :
```typescript
@Module({
  imports: [StripeModule.forRootAsync({
    inject: [ConfigService],
    useFactory: (c: ConfigService) => ({
      apiKey: c.get("STRIPE_SECRET_KEY"),
      options: { apiVersion: "2024-12-18" },
    }),
  })],
  controllers: [BillingController],
  providers: [BillingService, WebhookService],
})
export class BillingModule {}
```

**Endpoints nécessaires :**

| Endpoint | Description |
|---|---|
| `POST /billing/checkout` | Créer une session Stripe Checkout |
| `POST /billing/portal` | Ouvrir le portail client Stripe |
| `POST /billing/webhook` | Recevoir les événements Stripe (rawBody) |

**Webhook events à gérer :**
- `checkout.session.completed` → activer l'abonnement, créditer les crédits
- `invoice.paid` → recharger les crédits mensuels
- `customer.subscription.deleted` → downgrade vers Starter/free
- `invoice.payment_failed` → notifier l'utilisateur, suspendre après 3 échecs

**Prisma additions :**
```prisma
model Subscription {
  id                 String   @id @default(cuid())
  organizationId     String   @unique
  organization       Organization @relation(fields: [organizationId], references: [id])
  stripeCustomerId   String   @unique
  stripeSubId        String   @unique
  plan               String   // "starter" | "growth" | "scale"
  status             String   // "active" | "past_due" | "canceled"
  creditsRemaining   Int      @default(0)
  creditsTotal       Int      @default(0)
  currentPeriodEnd   DateTime
  createdAt          DateTime @default(now())
  updatedAt          DateTime @updatedAt
}
```

### 3.2.3 — Credit Guard (middleware)

```typescript
@Injectable()
export class CreditGuard implements CanActivate {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest();
    const orgId = req.headers["x-organization-id"];
    const sub = await this.prisma.subscription.findUnique({ where: { organizationId: orgId } });
    if (!sub || sub.creditsRemaining <= 0) {
      throw new ForbiddenException("Insufficient credits. Please upgrade your plan.");
    }
    return true;
  }
}
```

Appliquer sur `ContentController` et `ViralScoreController`.

---

## Étape 3.3 — Temps Réel avec Supabase Realtime (Semaine 3)

### Objectif

Remplacer le polling frontend sur les dashboards analytics et le calendrier par des updates en temps réel via WebSocket (Supabase Realtime ou socket.io).

### 3.3.1 — Option A : Supabase Realtime (recommandé)

Supabase écoute les changements Postgres (CDC via publication `supabase_realtime`) et pousse les événements aux clients.

**Tables à activer :**
```sql
alter publication supabase_realtime add table "Content";
alter publication supabase_realtime add table "AnalyticsEntry";
```

**Frontend — `lib/supabase.ts`** :
```typescript
import { createClient } from "@supabase/supabase-js";
export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);
```

**Composant calendrier — souscription temps réel :**
```typescript
useEffect(() => {
  const channel = supabase
    .channel("content-changes")
    .on("postgres_changes", {
      event: "*", schema: "public", table: "Content",
      filter: `brandId=eq.${brandId}`,
    }, (payload) => {
      queryClient.invalidateQueries(["content", brandId]);
    })
    .subscribe();
  return () => { supabase.removeChannel(channel); };
}, [brandId]);
```

### 3.3.2 — Option B : Socket.io (si backend seul)

Ajouter `@nestjs/platform-socket.io` + un `ContentGateway` qui émet `content:updated` après chaque `schedulePost()` ou `generateWithOrchestrator()`.

---

## Étape 3.4 — Workflow d'Approbation Contenu (Semaine 3-4)

### Objectif

Permettre à un `ADMIN` de valider le contenu généré avant publication (requis pour les clients Enterprise).

### États de workflow

```
DRAFT → REVIEW → APPROVED → SCHEDULED → PUBLISHED
                 ↘ REJECTED → DRAFT
```

### Modifications Prisma

```prisma
// Ajouter à Content
approvalNote  String?
reviewedAt    DateTime?
reviewedById  String?
reviewedBy    User?   @relation("ContentReviewedBy", fields: [reviewedById], references: [id])
```

### Endpoint tRPC à ajouter

```typescript
// Dans trpc.router.ts — content router
approve: this.trpc.orgProcedure
  .use(requireRole("ADMIN"))  // middleware de rôle
  .input(z.object({ contentId: z.string(), note: z.string().optional() }))
  .mutation(({ input, ctx }) => this.content.approveContent(input.contentId, ctx.userId!)),

reject: this.trpc.orgProcedure
  .use(requireRole("ADMIN"))
  .input(z.object({ contentId: z.string(), reason: z.string().min(10) }))
  .mutation(({ input, ctx }) => this.content.rejectContent(input.contentId, ctx.userId!, input.reason)),
```

---

## Étape 3.5 — Observabilité & Alertes (Semaine 4)

### 3.5.1 — Sentry (erreurs)

```bash
npm install @sentry/nestjs @sentry/node
```

```typescript
// main.ts — avant tout
Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
  tracesSampleRate: 0.1,
  integrations: [new Sentry.Integrations.Http({ tracing: true })],
});
```

Capturer les erreurs dans `HttpExceptionFilter` et les workers BullMQ (`onFailed` hooks).

### 3.5.2 — Métriques Prometheus + Grafana

```bash
npm install @willsoto/nestjs-prometheus prom-client
```

Métriques à exposer sur `/metrics` :
- `http_request_duration_seconds` (histogram par route)
- `content_generated_total` (counter)
- `queue_depth_gauge` (gauge par queue BullMQ)
- `viral_score_histogram` (distribution des scores)

Dashboard Grafana : importer le dashboard NestJS standard (ID: 16310).

### 3.5.3 — Alertes critiques (Sentry ou PagerDuty)

| Condition | Seuil | Action |
|---|---|---|
| Error rate > 1% | 5 min | Slack alert |
| Queue depth > 1000 | — | Scale workers |
| LangGraph timeout > 10% | 15 min | Slack + email |
| Memory heap > 400 MB | — | Auto-restart |

---

## Étape 3.6 — CI/CD Pipeline (Semaine 4-5)

### `.github/workflows/ci.yml`

```yaml
name: CI
on: [push, pull_request]

jobs:
  backend:
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:16
        env:
          POSTGRES_PASSWORD: test
          POSTGRES_DB: boostxai_test
        ports: ["5432:5432"]
      redis:
        image: redis:7
        ports: ["6379:6379"]
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20, cache: npm }
      - run: npm ci
        working-directory: backend
      - run: npx prisma generate && npx prisma migrate deploy
        working-directory: backend
        env:
          DATABASE_URL: postgresql://postgres:test@localhost/boostxai_test
      - run: npm run build
        working-directory: backend
      - run: npx tsc --noEmit
        working-directory: backend

  frontend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20, cache: npm }
      - run: npm ci
        working-directory: frontend
      - run: npm run build
        working-directory: frontend
      - run: npx playwright install --with-deps chromium
        working-directory: frontend
      - run: npx playwright test --project=chromium
        working-directory: frontend

  deploy:
    needs: [backend, frontend]
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: railway up --service backend
        env: { RAILWAY_TOKEN: ${{ secrets.RAILWAY_TOKEN }} }
```

---

## Étape 3.7 — Analytics Avancés (Semaine 5-6)

### Objectif

Remplacer les agrégations Postgres en temps réel par ClickHouse pour les requêtes analytics à fort volume.

### Architecture dual-write

```
X API → analytics-fetch queue → AnalyticsWorker
                                  ├── Postgres (AnalyticsEntry) — source of truth
                                  └── ClickHouse (raw_events) — pour les dashboards
```

**ClickHouse table :**
```sql
CREATE TABLE boostxai.raw_events (
  event_id    UUID DEFAULT generateUUIDv4(),
  brand_id    String,
  content_id  Nullable(String),
  metric      LowCardinality(String),  -- impressions | likes | retweets | replies
  value       Int64,
  recorded_at DateTime64(3),
  date        Date MATERIALIZED toDate(recorded_at)
) ENGINE = MergeTree()
PARTITION BY toYYYYMM(date)
ORDER BY (brand_id, metric, recorded_at);
```

**Service ClickHouse (`analytics.service.ts`) :**
```typescript
async getTimeSeriesFromClickHouse(brandId: string, metric: string, days: number) {
  const result = await this.clickhouse.query({
    query: `
      SELECT toDate(recorded_at) as day, sum(value) as total
      FROM boostxai.raw_events
      WHERE brand_id = {brandId:String}
        AND metric = {metric:String}
        AND recorded_at >= now() - INTERVAL {days:Int32} DAY
      GROUP BY day ORDER BY day
    `,
    query_params: { brandId, metric, days },
  });
  return result.json();
}
```

---

## Étape 3.8 — X API v2 Production (Semaine 5)

### Points bloquants actuels

1. **OAuth 2.0 PKCE flow** — Le `PublisherService` contient le squelette mais le callback OAuth n'est pas wired dans le frontend.
2. **Token refresh** — Le `XApiService` doit rafraîchir automatiquement l'`accessTokenEnc` quand le token expire (TTL 2h pour X v2).
3. **Rate limits** — X API v2 : 50 tweets/24h (Basic), 100/24h (Pro). Le `publish` queue doit avoir une logique de backoff.

### Actions

**`publisher.service.ts` — ajouter token refresh :**
```typescript
private async getValidToken(xAccount: XAccount): Promise<string> {
  const access = this.encryption.decrypt(xAccount.accessTokenEnc);
  if (!xAccount.tokenExpiresAt || xAccount.tokenExpiresAt > new Date()) return access;

  // Token expiré → refresh
  const refresh = this.encryption.decrypt(xAccount.refreshTokenEnc!);
  const newTokens = await this.xClient.refreshToken(refresh);

  await this.prisma.xAccount.update({
    where: { id: xAccount.id },
    data: {
      accessTokenEnc: this.encryption.encrypt(newTokens.access_token),
      refreshTokenEnc: this.encryption.encrypt(newTokens.refresh_token),
      tokenExpiresAt: new Date(Date.now() + newTokens.expires_in * 1000),
    },
  });

  return newTokens.access_token;
}
```

**`publish.worker.ts` — backoff sur rate limit (HTTP 429) :**
```typescript
async process(job: Job<PublishJobData>) {
  try {
    return await this.publisher.publish(job.data);
  } catch (err) {
    if (err.status === 429) {
      const retryAfter = parseInt(err.headers?.["x-rate-limit-reset"] ?? "900", 10);
      await job.moveToDelayed(Date.now() + retryAfter * 1000);
      return;
    }
    throw err;
  }
}
```

---

## Étape 3.9 — Sécurité Complémentaire (en parallèle)

| Action | Priorité | Outil |
|---|---|---|
| Rotation automatique `ENCRYPTION_KEY` | Haute | AWS KMS ou Vault |
| WAF (block SQLi, XSS, scrapers) | Haute | Cloudflare WAF |
| DKIM/SPF pour emails transactionnels | Moyenne | Resend.com |
| Penetration test (OWASP Top 10) | Haute | Burp Suite / HackerOne |
| SOC2 Type I (audit log complet) | Basse (Enterprise) | Drata |
| RGPD — droit à l'effacement | Haute | `DELETE cascade` + job async |

---

## Résumé des Priorités Phase 3

| Semaine | Livrable | Bloquant pour |
|---|---|---|
| S1 | Postgres prod + Redis prod + Deploy Railway + Vercel | Tout |
| S2 | Stripe billing + Credit guard | Monétisation |
| S3 | Supabase Realtime + Workflow approbation | UX temps réel |
| S4 | Sentry + Prometheus + CI/CD complet | Ops |
| S5 | X API OAuth prod + Token refresh + Rate limit backoff | Publisher live |
| S6 | ClickHouse analytics | Scale |

---

## Variables d'Environnement Phase 3 (complètes)

```env
# Database
DATABASE_URL=postgresql://...?sslmode=require&pgbouncer=true
DIRECT_URL=postgresql://...?sslmode=require

# Redis
REDIS_HOST=xxx.upstash.io
REDIS_PORT=6380
REDIS_PASSWORD=xxx
REDIS_TLS=true

# Auth
JWT_SECRET=<256-bit random>
JWT_EXPIRES_IN=15m
JWT_REFRESH_SECRET=<256-bit random>
JWT_REFRESH_EXPIRES_IN=7d

# Encryption
ENCRYPTION_KEY=<32-byte hex>

# Anthropic
ANTHROPIC_API_KEY=sk-ant-...

# X API
X_CLIENT_ID=...
X_CLIENT_SECRET=...
X_CALLBACK_URL=https://api.boostxai.com/auth/x/callback

# Stripe
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_PRICE_STARTER=price_...
STRIPE_PRICE_GROWTH=price_...
STRIPE_PRICE_SCALE=price_...

# Supabase
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJ...

# Monitoring
SENTRY_DSN=https://xxx@sentry.io/xxx

# App
NODE_ENV=production
PORT=3000
FRONTEND_URL=https://app.boostxai.com
CORS_ORIGINS=https://app.boostxai.com
```

---

*Document généré — Phase 2 backend finalisée le 2026-05-11. Phase 3 démarrage estimé : semaine suivante.*
