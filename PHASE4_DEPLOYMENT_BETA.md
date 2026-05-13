# BoostxAI — Phase 4 : Beta Deployment & Monitoring Guide

> Date : 2026-05-11 | Environnement : Production Beta | Stack : NestJS + Next.js + Neon + Upstash + Railway + Vercel

---

## 1. Architecture Beta

```
                    ┌─────────────────────────────────────────────┐
                    │              PRODUCTION BETA                 │
                    │                                             │
  Users             │  Vercel (Next.js 15)                        │
  ──────►  CDN  ───►│  app.boostxai.com                          │
                    │  └─ Static + SSR + Edge Functions           │
                    │              │                              │
                    │              ▼                              │
                    │  Railway (NestJS 10)                        │
                    │  api.boostxai.com                          │
                    │  ├─ Auth / JWT                             │
                    │  ├─ Billing (Stripe)                       │
                    │  ├─ Content (Anthropic Claude)             │
                    │  ├─ Realtime (Socket.IO)                   │
                    │  ├─ Waitlist / Beta access                 │
                    │  └─ Feature Flags                          │
                    │              │                              │
                    │    ┌─────────┴──────────┐                  │
                    │    ▼                    ▼                  │
                    │  Neon Postgres        Upstash Redis         │
                    │  (neondb)             (valid-chicken)       │
                    └─────────────────────────────────────────────┘
                              │
                    ┌─────────┴──────────┐
                    │  Monitoring         │
                    │  ├─ Sentry          │
                    │  ├─ PostHog         │
                    │  └─ Prometheus      │
                    └────────────────────┘
```

---

## 2. Checklist pré-déploiement

### 2.1 Variables d'environnement Production (backend Railway)

| Variable | Statut | Action requise |
|---|---|---|
| `NODE_ENV` | ✅ | Mettre à `production` |
| `PORT` | ✅ | Railway l'injecte automatiquement |
| `APP_URL` | ⏳ | `https://api.boostxai.com` |
| `FRONTEND_URL` | ⏳ | `https://app.boostxai.com` |
| `NEON_DATABASE_URL` | ✅ | Pooler URL — déjà configuré |
| `NEON_DIRECT_DATABASE_URL` | ✅ | Direct URL — déjà configuré |
| `REDIS_URL` | ✅ | Upstash TLS — déjà configuré |
| `JWT_SECRET` | ✅ | Généré |
| `JWT_REFRESH_SECRET` | ✅ | Généré |
| `ENCRYPTION_KEY` | ✅ | Généré (64 hex chars) |
| `STRIPE_SECRET_KEY` | ⏳ | Passer en clé LIVE (`sk_live_xxx`) |
| `STRIPE_PUBLISHABLE_KEY` | ⏳ | Passer en clé LIVE (`pk_live_xxx`) |
| `STRIPE_WEBHOOK_SECRET` | ⏳ | Reconfigurer pour le endpoint prod |
| `STRIPE_PRICE_STARTER_MONTHLY` | ⏳ | Créer les prix en mode LIVE |
| `STRIPE_PRICE_PRO_MONTHLY` | ⏳ | Créer les prix en mode LIVE |
| `STRIPE_PRICE_ENTERPRISE_MONTHLY` | ⏳ | Créer les prix en mode LIVE |
| `ANTHROPIC_API_KEY` | ✅ | Configuré |
| `SENTRY_DSN` | ⏳ | Créer projet NestJS dans Sentry |
| `POSTHOG_API_KEY` | ⏳ | Créer projet dans PostHog |
| `METRICS_USER` | ✅ | `prometheus` |
| `METRICS_PASSWORD` | ✅ | Généré |

### 2.2 Variables d'environnement Production (frontend Vercel)

| Variable | Valeur production |
|---|---|
| `NEXT_PUBLIC_API_URL` | `https://api.boostxai.com` |
| `NEXT_PUBLIC_WS_URL` | `wss://api.boostxai.com` |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | `pk_live_xxx` |
| `NEXT_PUBLIC_POSTHOG_KEY` | `phc_xxx` |
| `NEXT_PUBLIC_POSTHOG_HOST` | `https://eu.posthog.com` |
| `NEXT_PUBLIC_SENTRY_DSN` | DSN frontend Sentry |
| `SENTRY_AUTH_TOKEN` | Token Sentry pour source maps |

---

## 3. Déploiement Railway (Backend)

```bash
# 1. Login Railway
railway login

# 2. Link au projet existant
railway link

# 3. Configurer les variables de prod
railway variables set NODE_ENV=production
railway variables set APP_URL=https://api.boostxai.com
railway variables set FRONTEND_URL=https://app.boostxai.com
# ... (toutes les variables du tableau 2.1)

# 4. Déployer
railway up --service boostxai-api

# 5. Appliquer les migrations
railway run --service boostxai-api "npx prisma migrate deploy"

# 6. Vérifier le health check
curl https://api.boostxai.com/v1/health
```

---

## 4. Déploiement Vercel (Frontend)

```bash
# 1. Login Vercel
vercel login

# 2. Depuis le dossier frontend
cd frontend

# 3. Configurer les variables (ou via Dashboard Vercel)
vercel env add NEXT_PUBLIC_API_URL production
vercel env add NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY production
# ... (toutes les variables)

# 4. Déployer en production
vercel deploy --prod
```

---

## 5. Configuration Stripe Production

```bash
# 1. Créer les produits en mode LIVE dans Stripe Dashboard
# https://dashboard.stripe.com/products (sans /test/)

# 2. Configurer le webhook de production
# Dashboard → Développeurs → Webhooks → Ajouter un endpoint
# URL : https://api.boostxai.com/v1/webhooks/stripe
# Événements à écouter :
#   - customer.subscription.created
#   - customer.subscription.updated
#   - customer.subscription.deleted
#   - invoice.paid
#   - invoice.payment_failed

# 3. Copier le signing secret → STRIPE_WEBHOOK_SECRET sur Railway

# 4. Configurer le Customer Portal
# https://dashboard.stripe.com/settings/billing/portal
```

---

## 6. Stripe Webhook — Test local (dev)

```bash
# Dans un terminal dédié (laisser tourner)
stripe login
stripe listen --forward-to localhost:3001/v1/webhooks/stripe

# Tester les événements
stripe trigger customer.subscription.created
stripe trigger invoice.paid
```

---

## 7. Gestion de la Beta Waitlist

### Flux complet

```
1. User visite app.boostxai.com/waitlist
   └─ POST /v1/waitlist/join → position assignée

2. Admin invite les users depuis le dashboard
   └─ POST /v1/waitlist/:id/invite → code généré

3. User reçoit l'email avec le code
   └─ Vérifie : POST /v1/waitlist/validate-code
   └─ S'inscrit sur /signup avec le code

4. Lors de l'inscription
   └─ POST /v1/auth/x/validate-beta-code (à implémenter)
   └─ Code consommé : waitlist.status = REGISTERED
```

### Commandes admin

```bash
# Stats waitlist
curl -H "Authorization: Bearer $TOKEN" https://api.boostxai.com/v1/waitlist/stats

# Lister les pending
curl -H "Authorization: Bearer $TOKEN" "https://api.boostxai.com/v1/waitlist/pending?limit=20"

# Inviter les 10 premiers
curl -X POST -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"count": 10}' \
  https://api.boostxai.com/v1/waitlist/bulk-invite
```

---

## 8. Feature Flags — Gestion

```bash
# Lister tous les flags
curl -H "Authorization: Bearer $TOKEN" https://api.boostxai.com/v1/flags

# Activer un flag
curl -X POST -H "Authorization: Bearer $TOKEN" \
  https://api.boostxai.com/v1/flags/beta_access/toggle

# Créer un flag personnalisé
curl -X POST -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"key":"new_dashboard","name":"New Dashboard","type":"PERCENTAGE","enabled":true,"percentage":20}' \
  https://api.boostxai.com/v1/flags
```

### Flags par défaut créés

| Flag | Type | État initial |
|---|---|---|
| `beta_access` | BOOLEAN | ✅ activé |
| `viral_predictor` | BOOLEAN | ✅ activé |
| `content_workflow` | BOOLEAN | ✅ activé |
| `analytics_v2` | PERCENTAGE (20%) | ❌ désactivé |
| `x_auto_publish` | BOOLEAN | ❌ désactivé |
| `enterprise_sso` | ALLOWLIST | ❌ désactivé |

---

## 9. Monitoring & Observability

### 9.1 Sentry — Error tracking

```bash
# Créer 2 projets dans Sentry (org: nexus-qi) :
# 1. "boostxai-backend" (NestJS/Node.js) → copier DSN → SENTRY_DSN
# 2. "boostxai-frontend" (Next.js) → DSN déjà configuré

# Test Sentry (backend)
curl https://api.boostxai.com/v1/health/sentry-test  # si endpoint implémenté
```

### 9.2 PostHog — Product Analytics

```bash
# 1. Créer un projet sur app.posthog.com
# 2. Copier la Project API key
# 3. Configurer dans backend : POSTHOG_API_KEY
# 4. Configurer dans frontend : NEXT_PUBLIC_POSTHOG_KEY

# Événements trackés :
# - waitlist_joined
# - onboarding_org_created
# - onboarding_brand_created
# - onboarding_x_connect_started
# - onboarding_completed
# - team_invite_created
# - team_invite_copied
# - waitlist_shared
```

### 9.3 Prometheus + Grafana

```bash
# Endpoint métriques (auth requise)
curl -u prometheus:$METRICS_PASSWORD https://api.boostxai.com/v1/metrics

# Métriques clés disponibles :
# - http_requests_total{method, route, status}
# - http_request_duration_seconds
# - ai_credits_consumed_total
# - content_generated_total
# - active_websocket_connections
# - stripe_webhooks_processed_total
```

---

## 10. Rollback Plan

```bash
# Backend — Rollback vers version précédente Railway
railway rollback --service boostxai-api

# Frontend — Rollback Vercel
vercel rollback [deployment-url]

# Database — Rollback migration (DANGER — data loss possible)
# 1. Identifier la migration précédente dans prisma/migrations/
# 2. Railway: railway run --service boostxai-api "npx prisma migrate resolve --rolled-back <migration_name>"
# 3. Déployer une version sans la migration problématique
```

---

## 11. Beta Launch Checklist

### Semaine -1 (Avant launch)

- [ ] Variables d'env prod configurées sur Railway + Vercel
- [ ] Stripe passé en mode LIVE (clés + produits + webhook)
- [ ] Migrations prod appliquées : `prisma migrate deploy`
- [ ] Sentry projets créés et DSN configurés
- [ ] PostHog projet créé et clés configurées
- [ ] Customer Portal Stripe configuré
- [ ] Tests de charge léger : `k6 run load-test.js`
- [ ] Domaines custom configurés + SSL vérifié
- [ ] CI/CD pipeline validé (push main → auto-deploy)

### Jour J (Launch)

- [ ] Feature flag `beta_access` = ENABLED
- [ ] Page waitlist en live : app.boostxai.com/waitlist
- [ ] Monitoring actif (Sentry alertes + PostHog dashboard)
- [ ] `stripe listen` en prod = webhook live configuré
- [ ] Premiers 50 invités envoyés depuis /waitlist/bulk-invite

### Post-launch (Semaine 1)

- [ ] Tracker NPS (score > 50 = product-market fit signal)
- [ ] Vérifier rétention J7 (cible : > 40%)
- [ ] Analyser les événements PostHog (funnel: waitlist → onboarding → premier contenu)
- [ ] Ajuster la wave d'invitations selon la capacité serveur

---

## 12. URLs clés

| Service | URL |
|---|---|
| Frontend (prod) | https://app.boostxai.com |
| Backend API | https://api.boostxai.com |
| Swagger docs | https://api.boostxai.com/api/docs |
| Prometheus metrics | https://api.boostxai.com/v1/metrics |
| Health check | https://api.boostxai.com/v1/health |
| Waitlist page | https://app.boostxai.com/waitlist |
| Stripe Dashboard | https://dashboard.stripe.com |
| Sentry | https://nexus-qi.sentry.io |
| PostHog | https://eu.posthog.com/project |
| Railway | https://railway.app/project |
| Vercel | https://vercel.com/dashboard |
| Neon DB | https://console.neon.tech |
| Upstash Redis | https://console.upstash.com |

---

*Généré par Claude Code — Phase 4 Beta Readiness*
