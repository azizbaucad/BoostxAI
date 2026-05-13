# BoostxAI — Architecture Technique — Document v1.0

> **Classification :** Confidentiel — Phase 0 — Document Interne  
> **Version :** 1.0.0  
> **Date :** 2026-05-10  
> **Statut :** Draft Architectural Review

---

## Table des Matières

1. [Vision Architecturale](#1-vision-architecturale)
2. [Architecture Globale](#2-architecture-globale)
3. [Stack Technologique Recommandé](#3-stack-technologique-recommandé)
4. [Architecture Backend](#4-architecture-backend)
5. [Architecture Frontend](#5-architecture-frontend)
6. [Couche Intelligence Artificielle](#6-couche-intelligence-artificielle)
7. [Architecture Base de Données](#7-architecture-base-de-données)
8. [Infrastructure & Scaling](#8-infrastructure--scaling)
9. [Flux de Données Principaux](#9-flux-de-données-principaux)
10. [Sécurité & Brand Safety](#10-sécurité--brand-safety)
11. [Intégrations Externes](#11-intégrations-externes)
12. [Observabilité & Monitoring](#12-observabilité--monitoring)
13. [Roadmap Technique High-Level](#13-roadmap-technique-high-level)

---

## 1. Vision Architecturale

### Principes Directeurs

BoostxAI est conçu selon une architecture **cloud-native, AI-first, et multi-tenant** capable de gérer des milliers de marques simultanément tout en maintenant une isolation stricte des données et une personnalisation profonde par compte.

**Les cinq piliers architecturaux :**

| Pilier | Description |
|--------|-------------|
| **Résilience** | Zéro single point of failure. 99.99% uptime SLA. |
| **Performance** | Latence API < 200ms au P95. Stream temps réel via WebSocket. |
| **Scalabilité** | De 10 à 100 000 comptes gérés sans refactoring. |
| **Sécurité** | SOC 2 Type II ready dès le Day 1. Isolation des données par tenant. |
| **Intelligence** | IA propriétaire intégrée dans chaque couche du système. |

---

## 2. Architecture Globale

### 2.1 Vue Macro du Système

```
┌─────────────────────────────────────────────────────────────────────────┐
│                          UTILISATEURS FINAUX                            │
│          Marques · Agences · Équipes Marketing · Admins                 │
└──────────────────────────────┬──────────────────────────────────────────┘
                               │ HTTPS / WSS
┌──────────────────────────────▼──────────────────────────────────────────┐
│                          CDN & EDGE LAYER                               │
│                  Cloudflare (WAF · DDoS · Edge Cache)                   │
└──────────┬───────────────────┬───────────────────┬──────────────────────┘
           │                   │                   │
┌──────────▼──────┐  ┌─────────▼────────┐  ┌──────▼───────────────────┐
│  WEB APP (SPA)  │  │  MOBILE PWA      │  │  PUBLIC API / WEBHOOKS   │
│  Next.js 15     │  │  Next.js + PWA   │  │  REST + GraphQL           │
└──────────┬──────┘  └─────────┬────────┘  └──────┬───────────────────┘
           └─────────────┬─────┘                  │
                         │                        │
┌────────────────────────▼────────────────────────▼──────────────────────┐
│                        API GATEWAY (Kong / AWS API Gateway)             │
│              Rate Limiting · Auth · Routing · Logging                   │
└───────┬──────────────┬──────────────┬──────────────┬───────────────────┘
        │              │              │              │
┌───────▼──────┐ ┌─────▼──────┐ ┌───▼──────┐ ┌────▼──────────────────┐
│  AUTH SVC    │ │  USER SVC  │ │  BRAND   │ │  CONTENT ENGINE SVC   │
│  (Clerk)     │ │            │ │  SVC     │ │  (IA Core)             │
└──────────────┘ └────────────┘ └──────────┘ └───────────────────────┘
        │              │              │              │
┌───────▼──────────────▼──────────────▼──────────────▼──────────────────┐
│                        MESSAGE BROKER (Apache Kafka)                    │
│         Topics: content.generate · publish.queue · analytics.raw       │
└───────┬──────────────┬──────────────┬──────────────┬───────────────────┘
        │              │              │              │
┌───────▼──────┐ ┌─────▼──────┐ ┌───▼──────┐ ┌────▼──────────────────┐
│  SCHEDULER   │ │  PUBLISH   │ │  TREND   │ │  ANALYTICS ENGINE     │
│  SVC         │ │  SVC       │ │  WATCHER │ │  (Prédictif)           │
└──────────────┘ └────────────┘ └──────────┘ └───────────────────────┘
        │              │              │              │
┌───────▼──────────────▼──────────────▼──────────────▼──────────────────┐
│                      COUCHE DONNÉES                                     │
│   PostgreSQL · Redis · MongoDB · Pinecone (Vector DB) · S3              │
└────────────────────────────────────────────────────────────────────────┘
        │
┌───────▼───────────────────────────────────────────────────────────────┐
│                      COUCHE IA PROPRIÉTAIRE                            │
│   LLM Orchestrator · Fine-tuned Models · Viral Score Engine           │
│   Trend Analyzer · Brand Voice Cloner · Content Optimizer             │
└───────────────────────────────────────────────────────────────────────┘
```

### 2.2 Pattern Architectural : Microservices Event-Driven

L'architecture adopte un pattern **microservices découplés par événements** (Event-Driven Architecture). Chaque service :
- Est indépendamment déployable
- Possède sa propre base de données (Database per Service)
- Communique de manière asynchrone via Kafka pour les opérations non critiques
- Communique de manière synchrone via gRPC pour les opérations temps réel

---

## 3. Stack Technologique Recommandé

### 3.1 Vue d'Ensemble de la Stack

```
┌──────────────────────────────────────────────────────────────────────┐
│  LANGAGE PRINCIPAL       │  TypeScript 5.x (fullstack)              │
│  RUNTIME BACKEND         │  Node.js 22 LTS + Bun (workers)         │
│  LANGAGE IA/ML           │  Python 3.12 (ML pipelines)             │
│  FRONTEND FRAMEWORK      │  Next.js 15 (App Router)                │
│  BACKEND FRAMEWORK       │  NestJS 11 (microservices)              │
│  ORM                     │  Prisma 6 + Drizzle (queries perf.)     │
│  STATE MANAGEMENT        │  Zustand + TanStack Query               │
│  UI COMPONENTS           │  Radix UI + Tailwind CSS 4              │
│  ANIMATIONS              │  Framer Motion 12 + GSAP 3.12           │
├──────────────────────────────────────────────────────────────────────┤
│  BASE DE DONNÉES PRIN.   │  PostgreSQL 17 (Supabase managed)       │
│  CACHE                   │  Redis 8 (Upstash serverless)           │
│  BASE TEMPS RÉEL         │  Supabase Realtime                      │
│  BASE VECTORIELLE        │  Pinecone / pgvector                    │
│  STOCKAGE FICHIERS       │  AWS S3 + CloudFront                    │
│  STOCKAGE ANALYTIQUE     │  ClickHouse (OLAP)                      │
├──────────────────────────────────────────────────────────────────────┤
│  CLOUD PRINCIPAL         │  AWS (us-east-1 + eu-west-1 + af-south) │
│  CONTAINERISATION        │  Docker + Kubernetes (EKS)              │
│  CI/CD                   │  GitHub Actions + ArgoCD               │
│  INFRASTRUCTURE AS CODE  │  Terraform + Pulumi                     │
│  SERVICE MESH            │  Istio                                  │
├──────────────────────────────────────────────────────────────────────┤
│  LLM PRIMAIRE            │  Anthropic Claude 4 Opus (API)          │
│  LLM SECONDAIRE          │  OpenAI GPT-4o (redondance)             │
│  LLM LOCAL/FINE-TUNED    │  Mistral 7B fine-tuned (content gen)    │
│  ORCHESTRATION IA        │  LangChain + LangGraph (agents)         │
│  VECTOR SEARCH           │  Pinecone + FAISS (local)               │
│  EMBEDDINGS              │  text-embedding-3-large (OpenAI)        │
│  IMAGE/VIDÉO GEN         │  DALL-E 3 + Runway ML + Sora API        │
│  TREND INTELLIGENCE      │  X API v2 Firehose + Perplexity API     │
├──────────────────────────────────────────────────────────────────────┤
│  AUTH                    │  Clerk (multi-tenant) + JWT             │
│  PAIEMENTS               │  Stripe (billing + subscriptions)       │
│  EMAIL                   │  Resend + React Email                   │
│  MONITORING              │  Datadog + Sentry + Prometheus          │
│  LOGS                    │  Loki + Grafana                         │
│  MESSAGE BROKER          │  Apache Kafka (MSK) + BullMQ (jobs)    │
└──────────────────────────────────────────────────────────────────────┘
```

### 3.2 Justification des Choix Clés

**TypeScript fullstack :** Cohérence des types entre frontend et backend. Génération automatique des types depuis les schémas API (tRPC ou OpenAPI). Réduction drastique des bugs de contrat d'API.

**NestJS pour les microservices :** Module system opiné qui force une architecture propre. Support natif microservices (TCP, Kafka, Redis transports). Decorators et DI identiques à Angular, réduisant la courbe d'apprentissage pour un mono-repo.

**Next.js 15 App Router :** Server Components pour des performances maximales. Streaming SSR pour un Time-To-First-Byte exceptionnel. Edge Functions pour la personnalisation à la périphérie.

**Supabase (PostgreSQL managé + Realtime) :** Réduction de la complexité opérationnelle. Row Level Security natif pour l'isolation multi-tenant. Realtime basé sur WebSockets pour les mises à jour du dashboard en temps réel.

**Apache Kafka :** Garantie de delivery des événements critiques (publication, analytics). Capacité à rejouer les événements pour le debug et l'audit. Découplage parfait entre le Content Engine et les consumers (publisher, analytics, notifier).

**ClickHouse pour l'OLAP :** Agrégations analytiques 100-1000x plus rapides que PostgreSQL. Stockage colonne parfait pour les métriques de performance (reach, impressions, engagement rate). Supporte des requêtes sur des milliards de lignes en secondes.

---

## 4. Architecture Backend

### 4.1 Microservices et Responsabilités

```
┌─────────────────────────────────────────────────────────────────────┐
│                    CARTOGRAPHIE DES MICROSERVICES                   │
├──────────────────────┬──────────────────────────────────────────────┤
│  SERVICE             │  RESPONSABILITÉS                            │
├──────────────────────┼──────────────────────────────────────────────┤
│  auth-service        │  JWT, sessions, OAuth X/Google, MFA          │
│  user-service        │  Profils, équipes, rôles, invitations        │
│  brand-service       │  Comptes marque, brand voice, assets         │
│  content-engine      │  Génération IA, orchestration agents         │
│  scheduler-service   │  Calendrier éditorial, jobs cron             │
│  publisher-service   │  Publication X API, retry logic              │
│  analytics-service   │  Collecte métriques, calcul scores           │
│  trend-service       │  Monitoring trending topics X                │
│  notification-svc    │  Email, push, in-app notifications           │
│  billing-service     │  Stripe, abonnements, quotas                 │
│  brand-safety-svc    │  Modération IA, compliance checker           │
│  webhook-service     │  Inbound webhooks X/partenaires              │
└──────────────────────┴──────────────────────────────────────────────┘
```

### 4.2 Pattern API : tRPC + REST + GraphQL

**Stratégie hybride :**

- **tRPC** : Communication interne frontend ↔ backend BFF (Backend For Frontend). Type-safety end-to-end sans génération de code. Latence minimale.
- **REST** : API publique exposée aux clients enterprise (intégrations tierces, no-code tools).
- **GraphQL** : Endpoint flexible pour le dashboard analytics (queries complexes, subscriptions temps réel).

```typescript
// Exemple de router tRPC — Content Engine
export const contentRouter = createTRPCRouter({
  generate: protectedProcedure
    .input(z.object({
      brandId: z.string().cuid(),
      prompt: z.string().min(10).max(500),
      contentType: z.enum(['thread', 'post', 'carousel', 'reply']),
      viralOptimize: z.boolean().default(true),
      tone: z.enum(['professional', 'casual', 'bold', 'educational']),
    }))
    .mutation(async ({ ctx, input }) => {
      // Orchester l'agent IA, retourne le contenu généré + viral score
    }),

  getViralScore: protectedProcedure
    .input(z.object({ content: z.string(), brandId: z.string() }))
    .query(async ({ ctx, input }) => {
      // Retourne un score 0-100 + explications
    }),
});
```

### 4.3 BullMQ — Gestion des Files de Travail

```
QUEUES PRIORITAIRES :
│
├── queue:content-generation    (priority: HIGH, concurrency: 10)
│   └── Génération de contenu IA à la demande
│
├── queue:publish               (priority: CRITICAL, concurrency: 5)
│   └── Publication sur X — retry 3x avec backoff exponentiel
│
├── queue:analytics-fetch       (priority: MEDIUM, concurrency: 20)
│   └── Récupération métriques X API toutes les 15min
│
├── queue:trend-scan            (priority: MEDIUM, concurrency: 5)
│   └── Scan des tendances X toutes les 5min
│
└── queue:brand-safety-check    (priority: HIGH, concurrency: 15)
    └── Vérification avant publication (< 2s target)
```

---

## 5. Architecture Frontend

### 5.1 Structure de l'Application Next.js 15

```
app/
├── (auth)/
│   ├── login/
│   ├── signup/
│   └── onboarding/
│
├── (dashboard)/
│   ├── layout.tsx              # Shell principal avec navigation
│   ├── page.tsx                # Dashboard overview
│   ├── brands/
│   │   ├── [brandId]/
│   │   │   ├── page.tsx        # Brand overview
│   │   │   ├── content/        # Création et gestion de contenu
│   │   │   ├── campaigns/      # Gestion des campagnes
│   │   │   ├── analytics/      # Analytics avancées
│   │   │   ├── calendar/       # Calendrier éditorial
│   │   │   └── settings/       # Paramètres de la marque
│   ├── workspace/
│   │   ├── team/               # Gestion d'équipe
│   │   ├── billing/            # Facturation
│   │   └── settings/           # Paramètres workspace
│
├── api/
│   ├── trpc/                   # tRPC endpoint
│   ├── webhooks/               # Webhooks entrants
│   └── og/                     # Open Graph image generation
│
└── (marketing)/
    ├── page.tsx                # Landing page
    ├── pricing/
    └── docs/
```

### 5.2 Gestion d'État

```
STATE ARCHITECTURE :

┌─────────────────────────────────────────────────────────────────┐
│  SERVER STATE (TanStack Query)                                  │
│  - Données API (contenu, analytics, tendances)                  │
│  - Cache intelligent avec invalidation granulaire              │
│  - Optimistic updates pour l'UX temps réel                     │
├─────────────────────────────────────────────────────────────────┤
│  GLOBAL CLIENT STATE (Zustand)                                  │
│  - État UI (modals, sidebars, preferences)                      │
│  - Session utilisateur active                                   │
│  - Brand sélectionnée                                           │
├─────────────────────────────────────────────────────────────────┤
│  REAL-TIME STATE (Supabase Realtime)                            │
│  - Métriques live du dashboard                                  │
│  - Statut de publication en temps réel                          │
│  - Notifications collaborateur (multi-user)                     │
└─────────────────────────────────────────────────────────────────┘
```

---

## 6. Couche Intelligence Artificielle

### 6.1 Architecture des Agents IA

BoostxAI déploie une architecture **multi-agent orchestrée** via LangGraph, permettant à des agents spécialisés de collaborer pour produire du contenu ultra-optimisé.

```
┌─────────────────────────────────────────────────────────────────┐
│                    ORCHESTRATEUR MAÎTRE (LangGraph)             │
└────────────┬─────────┬────────────┬────────────┬───────────────┘
             │         │            │            │
      ┌──────▼──┐  ┌───▼──────┐ ┌──▼───────┐ ┌─▼────────────┐
      │ BRAND   │  │  TREND   │ │ CONTENT  │ │   VIRAL      │
      │ ANALYST │  │ WATCHER  │ │GENERATOR │ │  PREDICTOR   │
      │ AGENT   │  │  AGENT   │ │  AGENT   │ │   AGENT      │
      └──────┬──┘  └───┬──────┘ └──┬───────┘ └─┬────────────┘
             │         │           │            │
      ┌──────▼─────────▼───────────▼────────────▼────────────┐
      │              BRAND SAFETY GATE                        │
      │    (Modération IA avant toute sortie externe)         │
      └────────────────────────┬──────────────────────────────┘
                               │
                    ┌──────────▼─────────┐
                    │  CONTENT APPROVED  │
                    │  + VIRAL SCORE     │
                    │  + PUBLISH PLAN    │
                    └────────────────────┘
```

### 6.2 Description des Agents

**Brand Analyst Agent**
- Ingère : historique de publications, identité visuelle, brand voice guide, secteur d'activité
- Produit : profil de marque dynamique mis à jour en continu, recommandations de ton
- Modèle : Claude 4 Opus fine-tuné + embeddings de la marque en vector DB
- Fréquence : mise à jour du profil toutes les 24h, consultation à chaque génération

**Trend Watcher Agent**
- Ingère : X API Firehose (trending topics), Google Trends, Perplexity search
- Produit : liste des 50 tendances pertinentes par secteur, contexte et momentum
- Modèle : GPT-4o (vitesse) + analyse sémantique custom
- Fréquence : scan toutes les 5 minutes, alertes push si trending breakout détecté

**Content Generator Agent**
- Ingère : profil marque + tendances contextualisées + prompt utilisateur + type de contenu cible
- Produit : 3 variantes de contenu (thread/post/carrousel), texte + suggestions visuelles
- Modèle : Claude 4 Opus (qualité) + Mistral 7B fine-tuné (variantes rapides)
- Chaîne : Brand Analyst → Trend Context → Generation → Quality Check → Output

**Viral Predictor Agent**
- Ingère : contenu généré + historique de performance de la marque + tendances actuelles
- Produit : Viral Score (0-100) + décomposition des facteurs + suggestions d'amélioration
- Modèle : modèle custom entraîné sur 50M+ tweets (performances réelles X)
- Output : JSON structuré avec score, top 3 améliorations, timing optimal de publication

### 6.3 Pipeline de Génération de Contenu

```
ÉTAPE 1 — CONTEXT ASSEMBLY (< 500ms)
│  Charger profil marque depuis vector DB
│  Récupérer top 10 tendances pertinentes
│  Historique récent des 30 derniers posts
│
ÉTAPE 2 — PROMPT ENGINEERING (< 100ms)
│  Construire le system prompt dynamique
│  Injecter brand voice, ton, style guidelines
│  Ajouter contexte tendances + timing
│
ÉTAPE 3 — GENERATION (1-3s)
│  Appel Claude 4 Opus via streaming
│  Génération parallèle de 3 variantes
│  Streaming vers le frontend en temps réel
│
ÉTAPE 4 — VIRAL SCORING (< 800ms)
│  Analyse de chaque variante
│  Score + breakdown facteurs viraux
│  Recommandation de la meilleure variante
│
ÉTAPE 5 — BRAND SAFETY CHECK (< 500ms)
│  Vérification compliance (toxicité, contenu sensible)
│  Vérification brand guidelines violations
│  Approbation ou flag pour review humaine
│
ÉTAPE 6 — ENRICHMENT (< 300ms)
   Suggestions de hashtags optimisés
   Timing de publication recommandé
   Suggestions d'images/visuels
   Estimation de reach potentiel
```

### 6.4 Viral Score Engine — Modèle Propriétaire

Le **Viral Score** est l'un des actifs IP différenciants de BoostxAI. Il est calculé à partir d'un modèle custom entraîné sur des données propriétaires.

**Facteurs de scoring (pondérés) :**

```
VIRAL SCORE = f(
  emotional_trigger_strength     × 0.22,  # Émotion primaire déclenchée
  hook_quality_score             × 0.18,  # Force de l'accroche (premiers 10 mots)
  trend_alignment_score          × 0.15,  # Alignement avec tendances actuelles
  brand_voice_consistency        × 0.12,  # Cohérence avec la voix de la marque
  optimal_length_score           × 0.10,  # Longueur optimale pour engagement
  media_recommendation_score     × 0.08,  # Pertinence du média suggéré
  hashtag_reach_score            × 0.07,  # Potentiel de reach des hashtags
  timing_score                   × 0.05,  # Score du moment de publication
  audience_fit_score             × 0.03   # Adéquation audience de la marque
)
```

---

## 7. Architecture Base de Données

### 7.1 Stratégie Multi-Database

BoostxAI utilise une approche **polyglot persistence** : chaque type de données est stocké dans le système le plus adapté.

```
┌─────────────────────────────────────────────────────────────────────┐
│  DONNÉE                    │  STOCKAGE           │  RAISON          │
├────────────────────────────┼─────────────────────┼──────────────────┤
│  Utilisateurs, orgs, rôles │  PostgreSQL          │  ACID, relations │
│  Contenu généré            │  PostgreSQL          │  Full-text, ACID │
│  Calendrier publications   │  PostgreSQL          │  Transactions    │
│  Brand assets              │  S3 + CloudFront     │  Binaires, scale │
│  Embeddings marque         │  Pinecone / pgvector │  Vector search   │
│  Sessions, cache API       │  Redis               │  TTL, vitesse    │
│  Jobs & queues             │  Redis (BullMQ)      │  Queue native    │
│  Métriques analytiques     │  ClickHouse          │  OLAP, agrégats  │
│  Logs bruts                │  Loki + S3           │  Volume, coût    │
│  Trends data               │  MongoDB             │  Schéma flexible │
└────────────────────────────┴─────────────────────┴──────────────────┘
```

### 7.2 Schéma PostgreSQL — Entités Principales

```sql
-- Multi-tenancy via Organization
CREATE TABLE organizations (
  id          CUID PRIMARY KEY,
  name        TEXT NOT NULL,
  slug        TEXT UNIQUE NOT NULL,
  plan        TEXT NOT NULL DEFAULT 'starter',  -- starter|growth|enterprise
  x_api_keys  JSONB,                            -- Chiffré (AES-256)
  settings    JSONB DEFAULT '{}',
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Brand : compte géré par l'org
CREATE TABLE brands (
  id              CUID PRIMARY KEY,
  org_id          CUID REFERENCES organizations(id) ON DELETE CASCADE,
  name            TEXT NOT NULL,
  x_account_id    TEXT,
  x_handle        TEXT,
  brand_voice     JSONB,     -- Profil voix de marque (généré par IA)
  sector          TEXT,      -- fintech|telecom|ecommerce|etc.
  language        TEXT DEFAULT 'fr',
  is_active       BOOLEAN DEFAULT TRUE,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- Content : posts générés ou programmés
CREATE TABLE contents (
  id              CUID PRIMARY KEY,
  brand_id        CUID REFERENCES brands(id) ON DELETE CASCADE,
  type            TEXT NOT NULL,  -- post|thread|carousel|reply
  body            TEXT NOT NULL,
  variants        JSONB,          -- Array de variantes alternatives
  viral_score     SMALLINT,       -- 0-100
  viral_breakdown JSONB,          -- Détail du score
  status          TEXT DEFAULT 'draft',  -- draft|review|approved|scheduled|published|failed
  scheduled_at    TIMESTAMPTZ,
  published_at    TIMESTAMPTZ,
  x_post_id       TEXT,           -- ID retourné par X API
  media_urls      TEXT[],
  hashtags        TEXT[],
  created_by      CUID,
  approved_by     CUID,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- Analytics : métriques par post (snapshots)
CREATE TABLE post_metrics (
  id              CUID PRIMARY KEY,
  content_id      CUID REFERENCES contents(id),
  snapshot_at     TIMESTAMPTZ DEFAULT NOW(),
  impressions     BIGINT DEFAULT 0,
  reach           BIGINT DEFAULT 0,
  likes           INTEGER DEFAULT 0,
  reposts         INTEGER DEFAULT 0,
  replies         INTEGER DEFAULT 0,
  bookmarks       INTEGER DEFAULT 0,
  engagement_rate DECIMAL(5,4),
  link_clicks     INTEGER DEFAULT 0
);

-- Row Level Security — isolation tenant
ALTER TABLE brands ENABLE ROW LEVEL SECURITY;
CREATE POLICY brands_org_isolation ON brands
  USING (org_id = current_setting('app.current_org_id')::CUID);
```

### 7.3 ClickHouse — Schéma Analytics

```sql
-- Table principale analytics (partitionnée par mois)
CREATE TABLE brand_analytics (
  event_date      Date,
  brand_id        String,
  content_id      String,
  platform        LowCardinality(String),  -- x|instagram|linkedin
  metric_type     LowCardinality(String),  -- impression|engagement|follower_gain
  value           Int64,
  metadata        String  -- JSON
) ENGINE = MergeTree()
PARTITION BY toYYYYMM(event_date)
ORDER BY (brand_id, event_date, content_id);

-- Vue agrégée — Performance hebdomadaire
CREATE MATERIALIZED VIEW brand_weekly_performance AS
SELECT
  brand_id,
  toMonday(event_date) AS week,
  sumIf(value, metric_type = 'impression') AS total_impressions,
  sumIf(value, metric_type = 'engagement') AS total_engagements,
  avgIf(value, metric_type = 'engagement_rate') AS avg_engagement_rate,
  countDistinct(content_id) AS posts_count
FROM brand_analytics
GROUP BY brand_id, week;
```

---

## 8. Infrastructure & Scaling

### 8.1 Architecture Cloud (AWS Multi-Region)

```
RÉGION PRIMAIRE : us-east-1 (N. Virginia)
├── EKS Cluster (Kubernetes 1.32)
│   ├── Node Groups: spot instances (m7g.xlarge, c7g.2xlarge)
│   ├── Karpenter (autoscaling intelligent)
│   └── Services BoostxAI déployés en pods
│
├── RDS Aurora PostgreSQL 17 (Multi-AZ)
├── ElastiCache Redis 8 (cluster mode)
├── MSK (Kafka managé, 3 brokers, 6 partitions par topic)
├── S3 (assets, logs, backups)
└── CloudFront (CDN global)

RÉGION SECONDAIRE : eu-west-1 (Irlande)
├── EKS Cluster (réplica actif-passif)
├── RDS Aurora Read Replica
└── CloudFront (POP Europe + Afrique)

RÉGION AFRIQUE : af-south-1 (Cape Town)
├── CloudFront Edge (latence Afrique < 50ms)
└── ElastiCache Read Replica
```

### 8.2 Stratégie de Scaling

**Scaling Horizontal des Services :**

| Service | Min Replicas | Max Replicas | Trigger HPA |
|---------|-------------|-------------|-------------|
| content-engine | 3 | 50 | CPU > 60% ou queue depth > 100 |
| publisher | 2 | 20 | Queue size > 50 |
| trend-watcher | 2 | 10 | Statique (cron-driven) |
| analytics | 2 | 30 | CPU > 70% |
| api-gateway | 3 | 100 | Requests/s > 500 |

**Stratégie de Cache multi-niveaux :**
```
L1 : In-process cache (Node.js LRU, 5s TTL)
     → Brand profile, Viral Score model weights
L2 : Redis (Upstash, 60s-15min TTL)
     → API responses, Trending topics, User sessions
L3 : CDN Edge Cache (CloudFront, 5min-1h TTL)
     → Assets statiques, OG images générées
```

### 8.3 Disaster Recovery

- **RTO (Recovery Time Objective) :** < 15 minutes
- **RPO (Recovery Point Objective) :** < 5 minutes
- **Backup PostgreSQL :** snapshots continus Aurora (point-in-time recovery)
- **Backup Kafka :** réplication cross-region via MirrorMaker 2
- **Runbooks :** automatisés via AWS Systems Manager

---

## 9. Flux de Données Principaux

### 9.1 Flux : Génération et Publication de Contenu

```
UTILISATEUR                API GATEWAY           CONTENT ENGINE        X API
    │                           │                      │                 │
    │──[1] Prompt + Config──────▶│                      │                 │
    │                           │──[2] Auth + Route────▶│                 │
    │                           │                      │──[3] Load Brand │
    │                           │                      │    Context      │
    │                           │                      │──[4] Fetch      │
    │                           │                      │    Trends       │
    │◀───────────[5] Stream Begin────────────────────────│                 │
    │◀──[6] Content chunks (SSE)─────────────────────────│                 │
    │◀──[7] Viral Score──────────────────────────────────│                 │
    │                           │                      │                 │
    │──[8] Approve & Schedule───▶│                      │                 │
    │                           │──[9] Create Job───────▶ SCHEDULER       │
    │                           │                      │                 │
    [AT SCHEDULED TIME]         │                      │                 │
    │                           │                PUBLISHER SVC           │
    │                           │                      │──[10] Brand Safe│
    │                           │                      │      Check      │
    │                           │                      │──[11] POST──────▶│
    │                           │                      │◀─[12] Post ID───│
    │◀──[13] Published Notif.────────────────────────────│                 │
    │                           │                      │                 │
    [AFTER PUBLICATION]         │                ANALYTICS SVC           │
    │                           │                      │──[14] Fetch────▶│
    │                           │                      │    Metrics      │
    │◀──[15] Analytics Update (Realtime WebSocket)──────│                 │
```

### 9.2 Flux : Viral Predictor Temps Réel

```
ÉDITEUR DE CONTENU
│
├── [Frappe du texte] → Debounce 800ms
│
├── [Appel API] → POST /api/viral-score
│   └── Body: { content, brandId, timestamp }
│
├── [Content Engine reçoit]
│   ├── Tokenise et embedde le contenu
│   ├── Compare avec profil de la marque (cosine similarity)
│   ├── Évalue hook quality (premiers 15 mots)
│   ├── Cross-référence avec trending topics actuels
│   └── Passe dans le Viral Score Model
│
├── [Réponse < 800ms]
│   └── { score: 78, grade: "A-", improvements: [...], timing: "..." }
│
└── [Frontend] → Animation du score meter
    └── Mise à jour suggestions en temps réel
```

### 9.3 Flux : Trend Detection → Content Suggestion

```
TREND WATCHER (cron 5min)
│
├── Pull X API trending topics (géo-filtré par marché cible)
├── Analyse sémantique des tendances
├── Scoring de pertinence par secteur (brand sectors database)
│
├── [Si nouveau breakout trend détecté]
│   ├── Kafka topic: trend.breakout.{sector}
│   ├── Notification push → utilisateurs concernés
│   └── Pre-generate content suggestions (speculative)
│
└── [Chaque heure]
    ├── Update trend relevance scores
    └── Invalidate Redis cache → refresh frontend
```

---

## 10. Sécurité & Brand Safety

### 10.1 Sécurité Applicative

**Authentification & Autorisation :**
```
Multi-tenant RBAC Model :

ORGANIZATION OWNER    → Toutes permissions
BRAND ADMIN           → Gestion brand, approve, publish
CONTENT MANAGER       → Créer, éditer contenu (pas publish)
ANALYST               → Read-only analytics
VIEWER                → Read-only global
GUEST                 → Invité temporaire (72h TTL)

Implémentation :
- Clerk pour l'authentification (SSO, MFA, magic link)
- JWT avec claims org_id + brand_id + role
- PostgreSQL Row Level Security (RLS) pour isolation données
- API Gateway valide JWT avant tout routing
```

**Sécurité des Tokens X (OAuth 2.0) :**
```
- Tokens OAuth chiffrés AES-256-GCM en base (jamais en clair)
- Clés de chiffrement gérées via AWS KMS (rotation automatique 90j)
- Tokens refresh automatiquement avant expiration
- Révocation immédiate si compromission détectée
- Audit log de chaque utilisation du token
```

**Sécurité des Données :**
- Chiffrement en transit : TLS 1.3 partout
- Chiffrement au repos : AES-256 (RDS encrypted, S3 SSE-S3)
- Secrets management : AWS Secrets Manager + HashiCorp Vault
- PII handling : conformité RGPD (droit à l'oubli implémenté)
- Penetration testing : trimestriel par prestataire certifié

### 10.2 Brand Safety Engine

C'est une couche critique qui protège la réputation des marques clientes.

```
BRAND SAFETY PIPELINE (avant toute publication) :

[1] TOXICITY SCANNER
    Modèle : Perspective API + modèle custom
    Check : hate speech, discrimination, contenu offensant
    Seuil : score < 0.15 (très strict)

[2] BRAND GUIDELINES CHECKER
    Règles configurées par la marque :
    - Mots/expressions interdits
    - Sujets à éviter (politique, religion, concurrents nommément)
    - Ton de voix obligatoire
    - Hashtags blacklistés

[3] LEGAL & COMPLIANCE CHECKER
    - Détection de claims non étayés ("meilleur", "garanti", "n°1")
    - Vérification absence de diffamation
    - Check copyright sur citations / contenus tiers

[4] COMPETITIVE MENTION GUARD
    - Détection de mentions de concurrents directs
    - Flag si ton négatif envers concurrent

[5] CULTURAL SENSITIVITY CHECK
    Modèle fine-tuné sur contextes africains et francophones
    Évite les faux pas culturels spécifiques aux marchés cibles

[6] FINAL DECISION
    APPROVED → Publication autorisée
    WARNING  → Revue humaine recommandée (non bloquant)
    BLOCKED  → Publication bloquée + explication détaillée
```

### 10.3 Sécurité Infrastructure

- **WAF (Web Application Firewall) :** Cloudflare Enterprise (OWASP ruleset + custom rules)
- **DDoS Protection :** Cloudflare Magic Transit + AWS Shield Advanced
- **Network Policies :** Kubernetes NetworkPolicy + Istio mTLS (service-to-service)
- **Secret Scanning :** GitGuardian dans la CI/CD pipeline
- **SAST/DAST :** Snyk + OWASP ZAP dans la pipeline GitHub Actions
- **Container Security :** Trivy scanning, Chainguard base images (distroless)
- **Audit Logs :** Toutes les actions sensibles logguées (immuable, S3 WORM)

### 10.4 Conformité

| Standard | Statut Cible |
|----------|-------------|
| SOC 2 Type II | Audit J+12 mois |
| ISO 27001 | J+18 mois |
| RGPD (Europe) | Dès le Day 1 |
| NDPR (Nigeria) | Dès le Day 1 |
| PDPA (Sénégal) | Dès le Day 1 |
| PCI DSS (paiements) | Via Stripe (hors scope direct) |

---

## 11. Intégrations Externes

### 11.1 X (Twitter) API v2

```
TIERS D'ACCÈS NÉCESSAIRES :

Pro Tier (requis dès Day 1) :
- 300 000 tweets/mois de lecture
- 3 000 posts/mois par app
- Access au Filtered Stream (trending)

Enterprise Tier (J+6 mois) :
- Volume illimité
- Firehose access
- Historical data access
- Account Activity API (webhooks)

ENDPOINTS CLÉS UTILISÉS :
POST /2/tweets                    → Publication
GET  /2/users/:id/tweets          → Historique compte
GET  /2/tweets/search/recent      → Recherche tendances
GET  /2/tweets/:id/metrics        → Métriques détaillées
POST /2/tweets/search/stream      → Filtered stream temps réel
GET  /2/trends/place              → Trending topics (si disponible)
```

### 11.2 Autres Intégrations Phase 1

| Service | Usage | SDK |
|---------|-------|-----|
| Stripe | Abonnements, facturation, usage-based billing | stripe-node |
| Clerk | Auth multi-tenant, SSO enterprise | @clerk/nextjs |
| Resend | Emails transactionnels, notifications | resend |
| Sentry | Error tracking, performance monitoring | @sentry/nextjs |
| Datadog | Métriques infra, APM, dashboards ops | dd-trace |
| Cloudflare | CDN, WAF, Edge Functions | wrangler |
| Anthropic | Claude 4 Opus (contenu premium) | @anthropic-ai/sdk |
| OpenAI | GPT-4o (vitesse), DALL-E 3 (images) | openai |
| Pinecone | Vector database (brand embeddings) | @pinecone-db/client |
| Perplexity | Recherche web temps réel (trend context) | REST API |

### 11.3 Roadmap Intégrations Phase 2-3

- LinkedIn API (posts, company pages)
- Instagram Graph API (posts, stories, reels)
- TikTok for Business API
- Meta Ads API (publicités multi-plateformes)
- Salesforce CRM (enterprise clients)
- HubSpot (mid-market clients)
- Zapier / Make (no-code integrations)

---

## 12. Observabilité & Monitoring

### 12.1 Stack de Monitoring

```
MÉTRIQUES INFRA & APPLICATION
└── Prometheus + Grafana
    ├── Dashboards : latence API, error rate, throughput
    ├── Alertes : PagerDuty intégration pour on-call
    └── SLO tracking : 99.99% uptime, P95 < 200ms

LOGS APPLICATIFS
└── Loki + Grafana
    ├── Structured logging (JSON) — tous les services
    ├── Retention : 30 jours hot, 1 an cold (S3)
    └── Log correlation via trace ID

TRACING DISTRIBUÉ
└── OpenTelemetry + Jaeger
    ├── Trace end-to-end chaque requête API
    ├── Identification des bottlenecks IA
    └── Corrélation avec métriques Prometheus

ERROR TRACKING
└── Sentry
    ├── Alertes Slack en temps réel sur nouvelles erreurs
    ├── Replay de sessions (frontend debugging)
    └── Performance monitoring frontend (Core Web Vitals)

ANALYTICS PRODUIT
└── PostHog (self-hosted)
    ├── Feature flags (déploiement progressif)
    ├── Funnel analysis (onboarding, activation)
    └── Session recordings (UX research)
```

### 12.2 SLIs / SLOs

| Métrique | SLO Target | Alerte |
|----------|-----------|--------|
| Uptime API | 99.99% | < 99.95% |
| Latence API P95 | < 200ms | > 300ms |
| Latence génération contenu P50 | < 3s | > 5s |
| Latence publication X | < 5s | > 10s |
| Viral Score latence | < 800ms | > 1.5s |
| Brand Safety check | < 500ms | > 1s |
| Error rate | < 0.1% | > 0.5% |

---

## 13. Roadmap Technique High-Level

### Phase 0 — Fondations (Mois 1-2)

```
OBJECTIF : MVP interne fonctionnel

Infrastructure :
├── Setup comptes AWS, Cloudflare, Supabase, Clerk
├── Mono-repo Turborepo (Next.js + NestJS)
├── CI/CD pipeline GitHub Actions → EKS
├── PostgreSQL schema v1 + migrations Prisma
└── Environnements : dev, staging, prod

Services Core :
├── auth-service (Clerk intégration)
├── user-service + brand-service (CRUD)
├── content-engine v1 (Claude 4 Opus, sans agents)
├── publisher-service (X API v2)
└── Frontend : dashboard basique + éditeur de contenu

Livrable : Génération manuelle de contenu + publication X
```

### Phase 1 — Agents IA & Analytics (Mois 3-5)

```
OBJECTIF : Produit vendable aux early adopters

IA :
├── Brand Analyst Agent (profil dynamique)
├── Trend Watcher Agent (X trending, 5min cycle)
├── Viral Predictor v1 (modèle de scoring)
└── Brand Safety Engine v1

Analytics :
├── ClickHouse setup + pipeline analytics
├── Dashboard métriques temps réel
└── Rapport hebdomadaire automatique

Features :
├── Calendrier éditorial
├── Workflows d'approbation (Content Manager → Brand Admin)
├── Notifications temps réel (Supabase Realtime)
└── Billing Stripe (Starter + Growth)

Livrable : Beta privée avec 10 clients pilotes
```

### Phase 2 — Scale & Enterprise (Mois 6-9)

```
OBJECTIF : Produit enterprise-ready

Multi-compte :
├── Mode Scale-up (gestion 10+ brands par org)
├── Permissions granulaires par brand
└── Audit log complet

Intelligence :
├── Content Generator Agent v2 (multi-variantes)
├── Viral Predictor v2 (fine-tuning sur data clients)
├── Campaign Optimizer (IA budgets X Ads)
└── Competitive Intelligence (analyse concurrents)

Infrastructure :
├── Multi-région actif-actif (us-east-1 + eu-west-1)
├── SOC 2 Type II audit
└── API publique REST + webhooks (enterprise intégrations)

Livrable : Launch public + tier Enterprise
```

### Phase 3 — Expansion (Mois 10-18)

```
OBJECTIF : Leader marché Afrique + expansion globale

Nouvelles Plateformes :
├── LinkedIn intégration
├── Instagram Business intégration
└── TikTok for Business (pilote)

IA Avancée :
├── Modèles propriétaires fine-tunés (données BoostxAI)
├── Video content generation (Runway ML + Sora)
├── Voice-to-content (podcast → thread auto)
└── Competitive intelligence en temps réel

Business :
├── Marketplace de templates (community-driven)
├── White-label pour agences
├── Partner API pour intégrateurs
└── Mobile app native (React Native)
```

---

## Annexes

### A. Estimations de Coûts Infra (Monthly, à maturité)

| Composant | Usage | Coût Estimé |
|-----------|-------|-------------|
| EKS (compute) | 20 nodes m7g.xlarge | ~$2,800/mois |
| RDS Aurora PostgreSQL | Multi-AZ, 4 vCPU | ~$450/mois |
| ElastiCache Redis | r7g.large cluster | ~$300/mois |
| MSK Kafka | 3 brokers | ~$600/mois |
| ClickHouse (self-hosted) | 2x c7g.2xlarge | ~$600/mois |
| S3 + CloudFront | 50TB/mois transfer | ~$800/mois |
| Anthropic API | 100M tokens/mois | ~$3,000/mois |
| OpenAI API | 50M tokens/mois | ~$750/mois |
| Clerk | 10K MAU | ~$200/mois |
| Datadog + Sentry | Full suite | ~$500/mois |
| **TOTAL INFRA** | | **~$10,000/mois** |

*À 500 clients Growth plan ($199/mois) → $99,500 MRR. Ratio infra/revenu < 10%.*

### B. Références Architecturales

- Pattern : Microservices Event-Driven (Richardson, "Microservices Patterns")
- AI Orchestration : LangGraph (Agentic Workflows)
- Multi-tenancy : Database per service + RLS (Supabase best practices)
- Observabilité : OpenTelemetry standard (CNCF)

---

*Document préparé par : Architecture Team BoostxAI*  
*Prochaine révision : Après validation Phase 0 par les fondateurs*  
*Classification : CONFIDENTIEL — Ne pas distribuer*
