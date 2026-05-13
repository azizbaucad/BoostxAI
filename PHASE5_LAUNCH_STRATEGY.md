# PHASE 5 — Full Launch & Production Hardening
## Validation Complète + Plan Phase 6
**Date :** 2026-05-11 | **Statut :** ✅ VALIDÉE — Build 0 erreur TypeScript

---

## 1. BILAN PHASE 5 — AUDIT COMPLET

### 1.1 Livrables produits et validés

| # | Livrable | Fichiers clés | Statut |
|---|---|---|---|
| 1 | **Email Infrastructure (Resend)** | `mail/mail.service.ts`, `mail/mail.module.ts` | ✅ |
| 2 | **5 templates email dark-mode** | welcome, beta-invite, team-invite, password-reset, low-credits | ✅ |
| 3 | **Rate limiting fine-grained** | `auth.controller.ts` — 5/min register, 10/min login | ✅ |
| 4 | **CSP + Security headers production** | `next.config.ts` — HSTS, X-Frame, nosniff, Permissions-Policy | ✅ |
| 5 | **Redis health check** | `redis-health.indicator.ts`, `health.controller.ts` | ✅ |
| 6 | **Credit deduction atomique** | `content.service.ts` — `deductCredits()` Prisma transaction | ✅ |
| 7 | **CreditGuard sur /generate** | `content.controller.ts` — `@UseGuards(CreditGuard)` | ✅ |
| 8 | **Retry Anthropic (429/529/503)** | `callAnthropicWithRetry()` — exponential backoff x3 | ✅ |
| 9 | **Admin Panel complet** | `admin/` — waitlist, flags, users, stats | ✅ |
| 10 | **AdminGuard OWNER-only** | `admin.guard.ts` — ADMIN_ORG_ID configurable | ✅ |
| 11 | **CI/CD GitHub Actions** | `ci.yml` (lint+typecheck+test) + `deploy.yml` (Railway+Vercel) | ✅ |
| 12 | **betaInviteCode flow complet** | `register.dto.ts` + validation + consume dans `auth.service.ts` | ✅ |
| 13 | **JWT req.user fix cascade** | 7 fichiers — type `{ sub, email }` unifié partout | ✅ |
| 14 | **localStorage key fix** | `billing-content.tsx` — `token` → `accessToken` | ✅ |

### 1.2 Architecture backend Phase 5 — delta

```
backend/src/
├── modules/
│   ├── admin/            ← NOUVEAU
│   │   ├── admin.controller.ts   (11 routes)
│   │   ├── admin.service.ts
│   │   ├── admin.guard.ts        (OWNER + ADMIN_ORG_ID)
│   │   └── admin.module.ts
│   ├── mail/             ← NOUVEAU
│   │   ├── mail.service.ts       (5 méthodes, 5 templates HTML)
│   │   └── mail.module.ts        (@Global)
│   ├── content/          ← ENRICHI
│   │   ├── content.controller.ts  (CreditGuard + orgId passthrough)
│   │   ├── content.service.ts     (deductCredits + callAnthropicWithRetry)
│   │   └── content.module.ts      (CreditGuard registered)
│   ├── auth/             ← ENRICHI
│   │   ├── auth.controller.ts     (Throttle decorators)
│   │   ├── auth.service.ts        (betaInviteCode + MailService)
│   │   └── dto/register.dto.ts    (betaInviteCode field)
│   └── waitlist/         ← ENRICHI
│       └── waitlist.service.ts    (MailService.sendBetaInvite wired)
├── health/               ← ENRICHI
│   ├── redis-health.indicator.ts  ← NOUVEAU
│   ├── health.controller.ts       (+ redis check)
│   └── health.module.ts           (RedisHealthIndicator registered)
└── ..github/workflows/   ← NOUVEAU (à la racine du projet)
    ├── ci.yml
    └── deploy.yml
```

### 1.3 Variables d'environnement à compléter

```bash
# Backend (backend/.env)
RESEND_API_KEY=re_XXXXXXXX          # resend.com → API Keys → Create API Key
MAIL_FROM=BoostxAI <noreply@boostxai.com>  # Après vérif DNS domaine resend.com
ADMIN_ORG_ID=                        # SELECT id FROM "Organization" ORDER BY "createdAt" LIMIT 1
STRIPE_WEBHOOK_SECRET=whsec_XXXXXX  # stripe listen --forward-to localhost:3001/v1/webhooks/stripe
POSTHOG_API_KEY=phc_XXXXXXXX        # app.posthog.com → Project API key
SENTRY_DSN=https://XX@XX.sentry.io/XX  # sentry.io → New Project (NestJS)
X_CLIENT_ID=XXXXXXXX                 # developer.twitter.com → App → Keys
X_CLIENT_SECRET=XXXXXXXX

# Frontend (frontend/.env.local)
NEXT_PUBLIC_POSTHOG_KEY=phc_XXXXXXXX
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_XXXX
NEXT_PUBLIC_SENTRY_DSN=https://XX@XX.sentry.io/XX
```

### 1.4 Commandes déploiement production

```bash
# ── 1. Railway (backend) ──────────────────────────────────────────
npm install -g @railway/cli
railway login
cd backend
railway up --service boostxai-api
railway run --service boostxai-api "npx prisma migrate deploy"

# ── 2. Vercel (frontend) ─────────────────────────────────────────
npm install -g vercel
cd frontend && vercel login
vercel --prod

# ── 3. GitHub Actions Secrets ────────────────────────────────────
# Settings → Secrets → Actions → New repository secret
# RAILWAY_TOKEN         railway whoami --token
# VERCEL_TOKEN          vercel whoami --token
# VERCEL_ORG_ID         .vercel/project.json après vercel link
# VERCEL_PROJECT_ID     .vercel/project.json après vercel link
# NEON_DIRECT_DATABASE_URL
# STRIPE_PUBLISHABLE_KEY
# NEXT_PUBLIC_POSTHOG_KEY

# ── 4. Stripe webhook production ─────────────────────────────────
stripe listen --forward-to https://api.boostxai.com/v1/webhooks/stripe

# ── 5. Health check post-déploiement ────────────────────────────
curl https://api.boostxai.com/v1/health
# Attendu : { "status": "ok", "info": { "database": {}, "redis": {}, "memory_heap": {} } }
```

### 1.5 Routes API Phase 5 — Nouvelle surface

```
# Auth (rate-limited)
POST   /v1/auth/register          5 req/min — betaInviteCode optionnel
POST   /v1/auth/login             10 req/min
POST   /v1/auth/refresh           20 req/min

# Health étendu
GET    /v1/health                 DB + Redis + Memory
GET    /v1/health/ping            Liveness probe

# Admin (OWNER seulement + AdminGuard)
GET    /v1/admin/waitlist         ?status&limit&offset
GET    /v1/admin/waitlist/stats
POST   /v1/admin/waitlist/:id/invite
POST   /v1/admin/waitlist/bulk-invite    { count }
GET    /v1/admin/feature-flags
PATCH  /v1/admin/feature-flags/:key      { enabled, percentage, allowList }
GET    /v1/admin/users            ?limit&offset
GET    /v1/admin/stats

# Content (CreditGuard actif)
POST   /v1/brands/:id/content/generate  → vérifie crédits avant + déduit après
```

---

## 2. PLAN PHASE 6 — Scale & Expansion

### Vision
> BoostxAI Phase 6 : de la beta privée au produit de référence africain sur X. Croissance organique via product-led growth, multi-canal, API publique, et programme de parrainage viral.

### 2.1 Timeline — 6 semaines (42 jours)

```
Semaine 1-2  │  Foundation Scale       │ Tests + Reset password + Observability
Semaine 3-4  │  Product Expansion      │ Multi-X + Templates + Analytics avancé
Semaine 5-6  │  Growth Engine          │ API publique + Referral + PWA
```

---

### BLOC A — Foundation Scale (Semaines 1-2)

#### A1. Test suite — couverture ≥ 60%

Fichiers à créer :
```
backend/src/modules/auth/__tests__/auth.service.spec.ts
backend/src/modules/billing/__tests__/billing.service.spec.ts
backend/src/modules/content/__tests__/content.service.spec.ts
backend/src/modules/admin/__tests__/admin.guard.spec.ts
backend/src/modules/mail/__tests__/mail.service.spec.ts
backend/e2e/auth.e2e-spec.ts   (register → login → me → logout)
frontend/__tests__/onboarding.spec.tsx  (Playwright)
```

Stack : Jest (backend), Supertest (API integration), Playwright (E2E frontend).

#### A2. Password reset flow

Routes à créer :
```
POST /v1/auth/forgot-password   { email }
POST /v1/auth/reset-password    { token, newPassword }
```

Implémentation :
- Table `PasswordResetToken` (token UUID, userId, expiresAt 1h, usedAt)
- `MailService.sendPasswordReset()` déjà implémenté — il suffit de brancher
- Validation : token valide + non utilisé + non expiré

#### A3. Email verification

Routes à créer :
```
POST /v1/auth/verify-email        { token }
POST /v1/auth/resend-verification
```

- Envoyer email vérification au register (après `sendWelcome`)
- `User.emailVerified` mis à `true` + `emailVerifiedAt` timestamp
- Bloquer les actions critiques (billing, publish) si non vérifié

#### A4. Observability production

- **Sentry** — `captureException()` dans `GlobalExceptionFilter` (`sentry.config.ts` déjà prêt, DSN à remplir)
- **PostHog events** :
  - `user_registered` (avec plan=free, source=email|x_oauth)
  - `content_generated` (type, model, viralScore, creditsCost)
  - `plan_upgraded` (from, to, mrr_delta)
  - `invite_sent` (type=beta|team)
  - `admin_bulk_invite` (count)
- **Alertes Railway** : CPU > 80%, RAM > 400MB, latence > 2s
- **Uptime monitor** : BetterUptime sur `/v1/health/ping` (alerte Slack < 1min)

#### A5. Stripe webhooks prod — finalisation

- Tester `customer.subscription.created/updated/deleted` en mode live Stripe
- `invoice.payment_failed` → `sendLowCredits()` + désactivation douce du compte
- `invoice.payment_succeeded` → recharger crédits selon plan (STARTER: 500, PRO: 2000, ENTERPRISE: 10000)
- `checkout.session.completed` → lier `stripeCustomerId` à l'org

---

### BLOC B — Product Expansion (Semaines 3-4)

#### B1. Multi-compte X par organisation

Besoin métier : agences qui gèrent plusieurs marques avec des comptes X distincts.

Nouveau modèle Prisma :
```prisma
model OrgXAccount {
  id             String   @id @default(cuid())
  organizationId String
  xAccountId     String
  label          String?
  isDefault      Boolean  @default(false)
  addedAt        DateTime @default(now())

  organization Organization @relation(...)
  xAccount     XAccount     @relation(...)
  @@unique([organizationId, xAccountId])
}
```

Routes : `GET/POST/DELETE /v1/orgs/:orgId/x-accounts`

#### B2. Content Templates & Library

```
GET    /v1/brands/:id/templates
POST   /v1/brands/:id/templates        { name, content, variables[], tags[] }
PATCH  /v1/brands/:id/templates/:tid
DELETE /v1/brands/:id/templates/:tid
POST   /v1/brands/:id/templates/:tid/generate  → inject variables + generate
```

Variables dynamiques : `{{brand_name}}`, `{{product}}`, `{{promo_code}}`, `{{audience}}`

#### B3. Bulk scheduling & Calendar

```
POST /v1/brands/:id/content/bulk-schedule   multipart CSV
GET  /v1/brands/:id/calendar                ?from=2026-06-01&to=2026-06-30
```

Format CSV : `date_iso,text,type,hashtags`

Frontend : vue calendrier mensuel avec drag & drop (react-dnd ou framer-motion).

#### B4. Analytics avancé — KPI dashboard

Nouvelles métriques calculées (agrégation Redis cache 1h) :
```typescript
{
  engagementRate: number;       // (likes+RT+replies) / impressions
  bestPostingHours: number[];   // heures UTC top 5 engagement
  audienceGrowthRate: number;   // followers delta 7j/30j
  viralCoefficient: number;     // RT / posts publiés
  topHashtags: string[];        // top 5 hashtags par engagement
  contentROI: number;           // engagement / crédits dépensés
}
```

Nouvelle route : `GET /v1/brands/:id/analytics/kpi?period=7d|30d|90d`

#### B5. Webhooks sortants (Zapier/Make.com)

```
POST   /v1/webhooks              { url, events[], description? }
GET    /v1/webhooks
DELETE /v1/webhooks/:id
POST   /v1/webhooks/:id/test     → envoie un payload de test
```

Delivery : signature HMAC-SHA256 (`X-BoostxAI-Signature` header) + retry 3x avec backoff.
Queue : Upstash QStash (managed retry) ou Bull queue existante.

---

### BLOC C — Growth Engine (Semaines 5-6)

#### C1. API publique (Developer Portal)

Objectif : BoostxAI comme plateforme — intégration par des tiers (CRM, outils marketing).

```
GET  /api/public-docs           → Swagger public
POST /v1/public/generate        API key required + rate limit par clé
GET  /v1/public/brands          API key required
```

Gestion des clés API :
```prisma
model ApiKey {
  id             String    @id @default(cuid())
  organizationId String
  name           String
  keyHash        String    @unique  // SHA-256
  prefix         String             // "bx_live_XXXX" visible
  rateLimit      Int       @default(1000)  // req/mois
  lastUsedAt     DateTime?
  expiresAt      DateTime?
  createdAt      DateTime  @default(now())
}
```

Plan API : 1000 req/mois inclus dans Enterprise. Dépassement : $0.01/req.

#### C2. Programme de parrainage

Mécanisme viral : chaque user reçoit un code de parrainage unique.

```prisma
enum ReferralStatus { PENDING CONVERTED REWARDED }

model Referral {
  id          String         @id @default(cuid())
  referrerId  String
  referredId  String?
  code        String         @unique @default(cuid())
  status      ReferralStatus @default(PENDING)
  rewardGiven Boolean        @default(false)
  createdAt   DateTime       @default(now())
}
```

Récompense : +100 crédits parrain + 100 crédits filleul au 1er paiement (délai 30j anti-fraude).

#### C3. PWA mobile-first

- `manifest.json` + icônes adaptatives + splash screens
- Service Worker (next-pwa) pour cache offline des brouillons
- Push notifications : contenu prêt, approbation requise, crédits faibles
- Shortcut mobile : "Générer un post" depuis l'écran d'accueil

#### C4. Localisation EN/FR/PT

Actuellement : interface française uniquement. Cible : anglophone + lusophone (Angola, Mozambique).

```bash
npm install next-intl
# messages/fr.json, messages/en.json, messages/pt.json
# next.config.ts → i18n routing
```

#### C5. Brand Collaboration (Agences)

- Partage de contenu entre organisations (lecture seule ou édition)
- Espaces de travail partagés agences ↔ clients
- Permissions par marque : VIEWER, EDITOR, APPROVER

---

### 2.2 KPIs Phase 6 — Objectifs mesurables

| Métrique | Baseline Phase 5 | Objectif J+42 | Source |
|---|---|---|---|
| MRR | 0€ | 5 000€ | Stripe Dashboard |
| DAU | 0 | 200 | PostHog |
| Taux conversion waitlist→paid | — | 15% | Waitlist + Stripe |
| Posts générés / jour | 0 | 500 | CreditLedger |
| Viral coefficient | — | > 1.2 | Referral conversions |
| Churn mensuel | — | < 5% | Stripe `subscription.canceled` |
| NPS | — | > 50 | Enquête in-app |
| Couverture tests backend | 0% | ≥ 60% | Jest `--coverage` |
| Uptime API | — | ≥ 99.5% | BetterUptime |
| Latence P99 `/generate` | — | < 3s | Railway metrics |

---

### 2.3 Nouvelles dépendances Phase 6

| Besoin | Package | Côté |
|---|---|---|
| i18n | `next-intl` | Frontend |
| PWA | `next-pwa` | Frontend |
| Push notifs | `web-push` | Backend |
| Webhook delivery | `@upstash/qstash` | Backend |
| CSV parsing | `csv-parse` | Backend |
| E2E tests | `@playwright/test` | Déjà en devDeps |
| Password reset | Prisma model uniquement | Backend |
| API key hashing | `crypto` (Node built-in) | Backend |

---

### 2.4 Migration SQL Phase 6

```sql
-- phase6_scale

-- Password reset
CREATE TABLE "PasswordResetToken" (
  id          TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
  "userId"    TEXT NOT NULL REFERENCES "User"(id) ON DELETE CASCADE,
  token       TEXT UNIQUE NOT NULL,
  "expiresAt" TIMESTAMPTZ NOT NULL,
  "usedAt"    TIMESTAMPTZ,
  "createdAt" TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX ON "PasswordResetToken"(token);

-- Email verification
CREATE TABLE "EmailVerificationToken" (
  id          TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
  "userId"    TEXT NOT NULL REFERENCES "User"(id) ON DELETE CASCADE,
  token       TEXT UNIQUE NOT NULL,
  "expiresAt" TIMESTAMPTZ NOT NULL,
  "usedAt"    TIMESTAMPTZ,
  "createdAt" TIMESTAMPTZ DEFAULT NOW()
);

-- Referral program
CREATE TYPE "ReferralStatus" AS ENUM ('PENDING', 'CONVERTED', 'REWARDED');
CREATE TABLE "Referral" (
  id           TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
  "referrerId" TEXT NOT NULL REFERENCES "User"(id),
  "referredId" TEXT REFERENCES "User"(id),
  code         TEXT UNIQUE NOT NULL,
  status       "ReferralStatus" DEFAULT 'PENDING',
  "rewardGiven" BOOLEAN DEFAULT FALSE,
  "createdAt"  TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX ON "Referral"(code);

-- Content templates
CREATE TABLE "ContentTemplate" (
  id          TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
  "brandId"   TEXT NOT NULL REFERENCES "Brand"(id) ON DELETE CASCADE,
  name        TEXT NOT NULL,
  content     TEXT NOT NULL,
  variables   TEXT[] DEFAULT '{}',
  tags        TEXT[] DEFAULT '{}',
  "usageCount" INT DEFAULT 0,
  "createdAt" TIMESTAMPTZ DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ DEFAULT NOW()
);

-- API Keys
CREATE TABLE "ApiKey" (
  id               TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
  "organizationId" TEXT NOT NULL REFERENCES "Organization"(id) ON DELETE CASCADE,
  name             TEXT NOT NULL,
  "keyHash"        TEXT UNIQUE NOT NULL,
  prefix           TEXT NOT NULL,
  "rateLimit"      INT DEFAULT 1000,
  "usageCount"     INT DEFAULT 0,
  "lastUsedAt"     TIMESTAMPTZ,
  "expiresAt"      TIMESTAMPTZ,
  "createdAt"      TIMESTAMPTZ DEFAULT NOW()
);

-- Outgoing webhooks
CREATE TABLE "WebhookEndpoint" (
  id               TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
  "organizationId" TEXT NOT NULL REFERENCES "Organization"(id) ON DELETE CASCADE,
  url              TEXT NOT NULL,
  events           TEXT[] NOT NULL,
  secret           TEXT NOT NULL,
  enabled          BOOLEAN DEFAULT TRUE,
  "deliveryCount"  INT DEFAULT 0,
  "failureCount"   INT DEFAULT 0,
  "createdAt"      TIMESTAMPTZ DEFAULT NOW()
);
```

---

### 2.5 Ordre d'exécution Phase 6

```
J01-J07  Sprint 1  │ A2 (password reset) + A3 (email verify) + A4 (observability Sentry/PostHog)
J08-J14  Sprint 2  │ A5 (Stripe webhooks prod) + A1 (tests 60% coverage)
J15-J21  Sprint 3  │ B1 (multi-X accounts) + B2 (templates) + B3 (calendar/CSV)
J22-J28  Sprint 4  │ B4 (analytics KPI) + B5 (webhooks sortants)
J29-J35  Sprint 5  │ C1 (API publique + dev portal) + C2 (referral program)
J36-J42  Sprint 6  │ C3 (collaboration agences) + C4 (PWA) + C5 (i18n FR/EN/PT)
```

---

### 2.6 Analyse de risques Phase 6

| Risque | Probabilité | Impact | Mitigation |
|---|---|---|---|
| Twitter API v2 rate limits (Free = 500k tweets/mois) | Élevée | Critique | Cache agressif + queue différée + plan Elevated à 180€/mois si nécessaire |
| Coût Anthropic > revenus early stage | Moyenne | Élevé | `CreditGuard` actif + budget par plan + alertes `sendLowCredits` |
| Fraude referral (comptes multiples) | Moyenne | Moyen | IP fingerprint + délai 30j + email domain validation |
| Neon connexions saturées | Faible | Moyen | `connection_limit=10` + `pgbouncer=true` déjà configurés |
| Sentry quota dépassé (10k events/mois free) | Moyenne | Faible | `tracesSampleRate: 0.1` + filtrer 404 et health checks |
| Dérive de contexte LangGraph (orchestrateur) | Faible | Moyen | Timeout 60s déjà en place + fallback `generateStream` |

---

## 3. VUE GLOBALE — ÉTAT DE L'ART BOOSTXAI

### Phases complétées

| Phase | Contenu | Build |
|---|---|---|
| Phase 1 | Frontend scaffold + design system Stitch | ✅ |
| Phase 2 | Auth + Brand + Content + Analytics | ✅ |
| Phase 3 | Billing Stripe + Workflow approbation + RLS Neon | ✅ |
| Phase 4 | Beta (waitlist, feature-flags, team, PostHog, onboarding) | ✅ |
| **Phase 5** | **Email + Security + Admin + Credit system + CI/CD** | **✅ 0 erreur** |
| Phase 6 | Scale (tests, reset-password, API publique, referral, PWA) | 🔜 |

### Stack production actuelle

```
Frontend    Next.js 16.2.6 + React 19 + Tailwind 4 + Zustand
Backend     NestJS 10 + Prisma 5.22 + BullMQ + Winston
Database    Neon Postgres (pooler PgBouncer + direct migration)
Cache       Upstash Redis (rediss:// TLS)
AI          Anthropic claude-sonnet-4-6 + LangGraph orchestrator
Billing     Stripe v17.7.0 (2025-02-24.acacia)
Email       Resend (5 templates HTML dark-mode)
Auth        JWT HS256 + refresh token rotation + X OAuth2 PKCE
Security    Helmet + Throttler + CSP + HSTS + AdminGuard
Observability  Sentry + PostHog + Prometheus metrics
CI/CD       GitHub Actions (ci.yml + deploy.yml)
Deploy      Railway (backend) + Vercel (frontend)
```

---

*Document consolidé — Phase 5 validée, Phase 6 planifiée*
*BoostxAI Tech Lead Senior — 2026-05-11*
