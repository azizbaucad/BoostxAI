# BoostxAI — Phase 3 Summary
## Infrastructure & Production Readiness

**Date :** Mai 2026  
**Statut :** ✅ Consolidé — Prêt pour déploiement

---

## Architecture globale Phase 3

```
Frontend (Next.js 16)          Backend (NestJS 10)            Data
─────────────────────          ────────────────────           ────
Vercel (CDG1 + IAD1)    ──►   Railway (Docker)        ──►   Neon Postgres (pooled)
                               ├─ BillingModule              Upstash Redis (TLS)
Stripe.js (checkout)    ◄──   ├─ RealtimeModule              
Socket.IO client        ◄──   ├─ MonitoringModule            
Sentry @nextjs          ──►   └─ AuthModule                  
                               CI/CD : GitHub Actions
```

---

## S1 — Infrastructure ✅

### Neon Postgres
- `NEON_DATABASE_URL` (pooled via PgBouncer — runtime)
- `NEON_DIRECT_DATABASE_URL` (direct — migrations Prisma uniquement)
- Row-Level Security activée sur tables sensibles via migration SQL
- Helper `withOrgContext()` pour SET LOCAL app.current_org_id

### Upstash Redis
- `REDIS_URL` (format `rediss://` avec TLS)
- `UpstashService` global — IORedis avec reconnect automatique
- BullMQ configuré avec parsing URL automatique

### Déploiement
- **Railway** → backend NestJS via `backend/Dockerfile` (multi-stage, non-root)
- **Vercel** → frontend Next.js via `frontend/vercel.json` (2 régions, security headers)
- **GitHub Actions** → CI/CD complet (`lint → test → build → deploy`)

### Variables d'environnement requises
| Variable | Usage |
|---|---|
| `NEON_DATABASE_URL` | Prisma runtime (pooled) |
| `NEON_DIRECT_DATABASE_URL` | Prisma migrations |
| `REDIS_URL` | Upstash Redis TLS |
| `JWT_SECRET` / `JWT_REFRESH_SECRET` | Auth tokens |
| `STRIPE_SECRET_KEY` | Stripe API |
| `STRIPE_WEBHOOK_SECRET` | Webhook verification |
| `STRIPE_PRICE_*_MONTHLY` | Price IDs par plan |
| `SENTRY_DSN` | Monitoring erreurs |
| `ANTHROPIC_API_KEY` | Génération IA |
| `ENCRYPTION_KEY` | AES-256-GCM (64 hex chars) |
| `X_CLIENT_ID` / `X_CLIENT_SECRET` | OAuth X |

---

## S2 — Billing Stripe ✅

### Plans & Pricing
| Plan | Prix/mois | Crédits IA | Posts/mois | Marques |
|---|---|---|---|---|
| FREE | 0€ | 50 | 10 | 1 |
| STARTER | 29€ | 500 | 100 | 3 |
| PRO | 89€ | 2 000 | 500 | 10 |
| ENTERPRISE | 299€ | 10 000 | ∞ | ∞ |

### Fonctionnalités implémentées
- Checkout Stripe (14 jours trial, codes promo)
- Customer Portal (self-service annulation/changement)
- Webhooks sécurisés : `subscription.created/updated/deleted`, `invoice.paid/payment_failed`
- Credit Ledger (journal comptable de tous les mouvements)
- `CreditGuard` → bloque les endpoints IA si crédits insuffisants
- Reset automatique quotas à chaque `invoice.paid`

### Architecture webhook
```
Stripe → POST /v1/webhooks/stripe (rawBody)
  → signature verification (HMAC-SHA256)
  → processEvent()
    ├─ subscription.created → grant credits + update org plan
    ├─ subscription.updated → sync status
    ├─ subscription.deleted → downgrade FREE
    └─ invoice.paid → atomic credit renewal + reset quotas
```

### Setup Stripe requis
```bash
# 1. Créer les produits dans Stripe Dashboard
# 2. Copier les Price IDs dans .env
# 3. Configurer le webhook endpoint
stripe listen --forward-to localhost:3001/v1/webhooks/stripe
```

---

## S3 — Realtime & Workflow ✅

### WebSocket (Socket.IO)
- Namespace `/realtime` avec auth JWT au handshake
- Rooms par organisation : `org:{id}` et par user : `user:{id}`
- Événements : `content:updated`, `content:published`, `workflow:transition`, `credits:low`
- Hook frontend : `useRealtime(token)` → `on(event, handler)`

### Workflow d'approbation
```
DRAFT ──► REVIEW ──► APPROVED ──► SCHEDULED ──► PUBLISHED
    │         └──────────────────► DRAFT (rejeté)
    │                                     │
    └──── (direct, si ADMIN/OWNER) ───────┘
```

| Rôle | Soumettre | Approuver | Rejeter |
|---|---|---|---|
| VIEWER | ✗ | ✗ | ✗ |
| EDITOR | ✓ | ✗ | ✗ |
| ADMIN | ✓ | ✓ | ✓ |
| OWNER | ✓ | ✓ | ✓ |

### Endpoints workflow
| Méthode | Route | Rôle minimum |
|---|---|---|
| POST | `/v1/content/:id/submit-review` | EDITOR |
| POST | `/v1/content/:id/review` | ADMIN |
| GET | `/v1/content/:id/workflow` | VIEWER |

---

## S4 — Monitoring & Observabilité ✅

### Sentry
- `@sentry/node` v8 — init avant bootstrap NestJS
- Filtrage automatique des headers sensibles (Authorization, cookie, Stripe-Signature)
- Sampling configurable via `SENTRY_TRACES_SAMPLE_RATE`

### Prometheus
- Endpoint `GET /metrics` avec Basic Auth
- 14 métriques custom : HTTP latence/erreurs, génération, publication, crédits, X API
- Intégration Grafana via scrape config standard

### Grafana Dashboard (recommandé)
```yaml
# prometheus.yml
scrape_configs:
  - job_name: boostxai
    basic_auth:
      username: prometheus
      password: ${METRICS_PASSWORD}
    static_configs:
      - targets: ['api.boostxai.com:443']
    metrics_path: /metrics
    scheme: https
```

---

## S5 — X API Production ✅

### OAuth2 Token Refresh
- Cron horaire : refresh auto des tokens expirant dans < 2h
- Refresh proactif à -5min avant expiry (lors de chaque publish)
- Tokens chiffrés AES-256-GCM en base

### Backoff 429 Rate-Limit
```
Attempt 1 → wait 1s + jitter
Attempt 2 → wait 2s + jitter
Attempt 3 → wait 4s + jitter
...
Max 5 tentatives, cap 60s
Respect du header Retry-After si présent
```

---

## Modèle de données Phase 3 (nouvelles tables)

```sql
Organization  ──┬── Subscription (Stripe sync)
                └── CreditLedger (journal crédits)
Content       ──── ContentReview (workflow)
```

**Nouveaux champs Organization :**
- `stripeCustomerId`, `stripeSubscriptionId`, `subscriptionStatus`
- `currentPeriodEnd`, `aiCreditsBalance`, `aiCreditsUsed`

**Nouveaux statuts ContentStatus :**
- `REVIEW` (soumis pour relecture)
- `APPROVED` (validé par ADMIN/OWNER)

---

## Commandes de déploiement

### Setup initial (une fois)
```bash
# 1. Installer les dépendances
cd backend && npm install
cd ../frontend && npm install

# 2. Générer le client Prisma
cd backend && npx prisma generate

# 3. Appliquer les migrations
npx prisma migrate deploy

# 4. Configurer Stripe
stripe listen --forward-to localhost:3001/v1/webhooks/stripe

# 5. Déployer Railway
railway login && railway link && railway up

# 6. Déployer Vercel
cd ../frontend && vercel deploy --prod
```

### Secrets GitHub Actions à configurer
```
RAILWAY_TOKEN
VERCEL_TOKEN
VERCEL_ORG_ID
VERCEL_PROJECT_ID
STRIPE_PUBLISHABLE_KEY
```

### Variables Railway (production)
Toutes les variables de `backend/.env.example` avec valeurs production.

---

## Points bloquants avant Phase 4

### ✅ Prêt
- Infrastructure complète (Neon + Upstash + Railway + Vercel)
- Billing Stripe opérationnel (3 plans, webhooks, crédits)
- Workflow d'approbation (DRAFT→REVIEW→APPROVED)
- Realtime WebSocket (Socket.IO)
- Monitoring (Sentry + Prometheus)
- X API robuste (retry, token refresh)
- CI/CD GitHub Actions

### ⚠️ À valider avant Phase 4 (Beta)
1. **Stripe** : créer les produits/prix dans le Dashboard et copier les Price IDs dans `.env`
2. **Neon** : créer le projet, copier les connection strings
3. **Upstash** : créer l'instance Redis, copier l'URL TLS
4. **Railway** : configurer le projet et les secrets
5. **Vercel** : connecter le repo GitHub, configurer les env vars
6. **Sentry** : créer 2 projets (backend + frontend), copier les DSN
7. **X Developer App** : mettre à jour les callback URLs de prod
8. **Prisma migrate** : lancer `prisma migrate deploy` sur la DB de prod
9. **Test end-to-end** : valider le flux complet (signup → checkout → generate → publish)
10. **Stripe webhooks** : enregistrer l'endpoint prod dans le Dashboard Stripe

### 🚀 Phase 4 — Beta & Launch (prochaines étapes)
- Onboarding flow (email de bienvenue, tutoriel)
- Beta waitlist & invitation system
- Dashboard analytics avancé
- Mobile responsive (bottom nav déjà en place)
- Rate limiting spécifique par plan
- Admin panel interne

---

*Phase 3 consolidée le 11 Mai 2026 — BoostxAI Architecture Team*
