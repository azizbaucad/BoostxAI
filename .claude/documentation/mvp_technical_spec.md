# BoostxAI — MVP Technical Specification — v1.0

> **Classification :** Confidentiel — Phase 1 — Document Développement  
> **Version :** 1.0.0  
> **Date :** 2026-05-10  
> **Statut :** Prêt pour sprint planning  
> **Références :** specs_fonctionnelles_boostxAI.md · architecture_technique_boostxAI.md

---

## Table des Matières

1. [Définition Précise du MVP](#1-définition-précise-du-mvp)
2. [Modèles de Données TypeScript](#2-modèles-de-données-typescript)
3. [Prisma Schema Complet](#3-prisma-schema-complet)
4. [Plan d'Implémentation des Microservices](#4-plan-dimplémentation-des-microservices)
5. [Tasks Techniques Prioritaires](#5-tasks-techniques-prioritaires)
6. [Architecture Mono-Repo](#6-architecture-mono-repo)
7. [Variables d'Environnement](#7-variables-denvironnement)
8. [Plan de Test](#8-plan-de-test)

---

## 1. Définition Précise du MVP

### 1.1 Définition

Le MVP est la **version minimale livrable à 10 clients pilotes** qui démontre la valeur core de BoostxAI : générer du contenu viral optimisé par l'IA et le publier sur X avec un score de performance mesurable.

### 1.2 Matrice IN / OUT

```
┌─────────────────────────────────────────────────┬──────┬──────┐
│  FONCTIONNALITÉ                                 │  IN  │ OUT  │
├─────────────────────────────────────────────────┼──────┼──────┤
│ Signup / Login (email + Google + X OAuth)       │  ✓   │      │
│ Création organisation (1 org/compte)            │  ✓   │      │
│ Invitation membres (max 5 Growth)               │  ✓   │      │
│ RBAC (OWNER, BRAND_ADMIN, CONTENT_MANAGER)      │  ✓   │      │
│ Création brand (1-3 selon plan)                 │  ✓   │      │
│ Connexion compte X (OAuth 2.0 PKCE)             │  ✓   │      │
│ Génération post IA (Claude 4 Opus)              │  ✓   │      │
│ Génération thread IA                            │  ✓   │      │
│ Génération carrousel IA                         │  ✓   │      │
│ Streaming SSE contenu                           │  ✓   │      │
│ 3 variantes simultanées                         │  ✓   │      │
│ Viral Predictor (score temps réel)              │  ✓   │      │
│ Brand Safety Engine v1                          │  ✓   │      │
│ Éditeur de contenu (rich text)                  │  ✓   │      │
│ Workflow approbation (REVIEW → APPROVED)        │  ✓   │      │
│ Publication X (post + thread)                   │  ✓   │      │
│ Scheduling (programmer à l'avance)              │  ✓   │      │
│ Calendrier éditorial (vue mois)                 │  ✓   │      │
│ Dashboard analytics basique (7j/30j)            │  ✓   │      │
│ Notifications in-app                            │  ✓   │      │
│ Notifications email (transactionnelles)         │  ✓   │      │
│ Onboarding guidé + Brand Analysis IA            │  ✓   │      │
│ Brand Voice configuration                       │  ✓   │      │
├─────────────────────────────────────────────────┼──────┼──────┤
│ Billing Stripe (abonnements)                    │      │  ✗   │
│ Trend Watcher Agent (cron 5min)                 │      │  ✗   │
│ ClickHouse analytics avancées                   │      │  ✗   │
│ Génération d'images IA (DALL-E 3)               │      │  ✗   │
│ Calendrier vue semaine / drag & drop            │      │  ✗   │
│ API publique REST                               │      │  ✗   │
│ Rapport hebdomadaire automatique                │      │  ✗   │
│ Mode Scale-up (> 3 brands)                      │      │  ✗   │
│ LinkedIn / Instagram / TikTok                   │      │  ✗   │
│ Command palette (⌘K)                            │      │  ✗   │
│ PWA (service worker, offline)                   │      │  ✗   │
│ SSO enterprise SAML                             │      │  ✗   │
│ Audit log complet                               │      │  ✗   │
│ Export CSV analytics                            │      │  ✗   │
│ Competitive Intelligence                        │      │  ✗   │
└─────────────────────────────────────────────────┴──────┴──────┘
```

### 1.3 Critères de Succès du MVP

```
CRITÈRE TECHNIQUE (pré-lancement) :
├── Génération contenu < 4s (P90)
├── Viral Score < 1s (P90)
├── Brand Safety check < 600ms (P90)
├── Publication X success rate > 98%
├── Zero data leakage inter-tenant (RLS tests passing)
└── Core Web Vitals : LCP < 2.5s, CLS < 0.1, INP < 200ms

CRITÈRE PRODUIT (30 jours après beta) :
├── 10 clients pilotes actifs
├── Minimum 5 publications / client / semaine
├── NPS ≥ 50 sur les pilotes
└── Zéro incident de brand safety (publication bloquée non notifiée)
```

---

## 2. Modèles de Données TypeScript

### 2.1 Entités Principales

```typescript
// ═══════════════════════════════════════════════════════
// types/organization.ts
// ═══════════════════════════════════════════════════════
export type OrgPlan = 'starter' | 'growth' | 'enterprise';
export type MemberRole = 'OWNER' | 'BRAND_ADMIN' | 'CONTENT_MANAGER' | 'ANALYST' | 'VIEWER';
export type InviteStatus = 'pending' | 'accepted' | 'expired' | 'revoked';

export interface Organization {
  id: string;
  name: string;
  slug: string;
  plan: OrgPlan;
  stripeCustomer: string | null;
  settings: OrganizationSettings;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface OrganizationSettings {
  requireApproval: boolean;         // Workflow approbation activé
  maxBrands: number;                // Selon plan
  aiCreditsMonthly: number;         // Selon plan
  defaultTimezone: string;          // 'Africa/Dakar'
  defaultLanguage: 'fr' | 'en';
}

export interface OrgMember {
  id: string;
  orgId: string;
  userId: string;                   // Clerk user_id
  role: MemberRole;
  isActive: boolean;
  joinedAt: Date;
  updatedAt: Date;
}

export interface Invitation {
  id: string;
  orgId: string;
  email: string;
  role: MemberRole;
  token: string;
  status: InviteStatus;
  invitedBy: string;
  expiresAt: Date;
  acceptedAt: Date | null;
  createdAt: Date;
}


// ═══════════════════════════════════════════════════════
// types/brand.ts
// ═══════════════════════════════════════════════════════
export type SectorType =
  | 'fintech' | 'telecom' | 'ecommerce' | 'healthtech'
  | 'edtech' | 'agritech' | 'media' | 'logistics' | 'other';

export interface Brand {
  id: string;
  orgId: string;
  name: string;
  sector: SectorType;
  language: 'fr' | 'en' | 'fr-en';
  description: string | null;

  // Connexion X
  xAccountId: string | null;
  xHandle: string | null;
  xDisplayName: string | null;
  xProfileImageUrl: string | null;
  xTokenExpiresAt: Date | null;
  xConnectedAt: Date | null;
  xScopes: string[];

  // Intelligence IA
  brandVoice: BrandVoiceProfile | null;
  brandVoiceUpdated: Date | null;
  brandSafetyConfig: BrandSafetyConfig;

  // Audit
  auditReport: BrandAuditReport | null;
  auditReportAt: Date | null;

  isActive: boolean;
  onboardingComplete: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface BrandVoiceProfile {
  tone: 'professional' | 'casual' | 'bold' | 'educational';
  formalityLevel: number;           // 1-10
  values: string[];                 // ['innovation', 'confiance']
  avoidTopics: string[];
  signatureKeywords: string[];
  forbiddenWords: string[];
  blacklistedHashtags: string[];
  preferredEmojis: string[];
  language: 'fr' | 'en' | 'fr-en';
  generatedAt: string;              // ISO 8601
  generatedFromPostsCount: number;
  confidenceScore: number;          // 0-100
}

export interface BrandSafetyConfig {
  forbiddenWords: string[];
  avoidedTopics: string[];
  blacklistedHashtags: string[];
  competitors: string[];            // Noms des concurrents à ne pas mentionner
  strictMode: boolean;              // True = bloquer les WARNINGs aussi
  overrideAllowed: boolean;         // BRAND_ADMIN peut forcer
}

export interface BrandAuditReport {
  visibilityScore: number;          // 0-100
  postingFrequency: string;
  engagementRateAvg: number;
  topContentTypes: string[];
  bestPostingTimes: string[];
  brandVoiceDetected: string;
  quickWins: Array<{
    title: string;
    description: string;
    impact: 'HIGH' | 'MEDIUM' | 'LOW';
  }>;
  generatedAt: string;
}


// ═══════════════════════════════════════════════════════
// types/content.ts
// ═══════════════════════════════════════════════════════
export type ContentType = 'post' | 'thread' | 'carousel' | 'reply';
export type ContentStatus =
  | 'draft' | 'review' | 'approved' | 'scheduled'
  | 'published' | 'failed' | 'deleted';
export type ContentIntent = 'awareness' | 'engagement' | 'conversion' | 'educational';
export type ContentTone = 'professional' | 'casual' | 'bold' | 'educational';

export interface Content {
  id: string;
  brandId: string;
  orgId: string;

  contentType: ContentType;
  tone: ContentTone | null;
  intent: ContentIntent | null;
  generationPrompt: string | null;

  body: string;
  variants: ContentVariant[] | null;
  selectedVariant: 'A' | 'B' | 'C';
  hashtags: string[];
  mediaUrls: string[];

  viralScore: number | null;            // 0-100
  viralBreakdown: ViralScoreResult | null;
  viralScoredAt: Date | null;

  safetyStatus: 'APPROVED' | 'WARNING' | 'BLOCKED';
  safetyReport: BrandSafetyReport | null;
  safetyOverride: boolean;

  visualSuggestion: string | null;
  estimatedReachMin: number | null;
  estimatedReachMax: number | null;
  optimalPublishTime: string | null;    // "18:30"

  status: ContentStatus;
  scheduledAt: Date | null;
  publishedAt: Date | null;
  xPostId: string | null;
  xThreadIds: string[];

  createdBy: string;
  updatedBy: string | null;
  approvedBy: string | null;
  approvedAt: Date | null;
  rejectedBy: string | null;
  rejectedAt: Date | null;
  rejectReason: string | null;

  version: number;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
}

export interface ContentVariant {
  id: 'A' | 'B' | 'C';
  body: string;
  viralScore: number | null;
  charCount: number;
}

export interface ThreadTweet {
  position: number;                 // 1-based
  body: string;
  charCount: number;
}

export interface CarouselSlide {
  position: number;
  title: string;
  body: string;
  visualHint: string;               // Description pour le designer
}


// ═══════════════════════════════════════════════════════
// types/viral-score.ts
// ═══════════════════════════════════════════════════════
export type ViralGrade = 'S' | 'A' | 'A-' | 'B+' | 'B' | 'B-' | 'C+' | 'C' | 'D' | 'F';

export interface ViralScoreFactor {
  score: number;                    // 0-100
  weight: number;                   // Poids dans le score global
  explanation: string;
}

export interface ViralScoreResult {
  score: number;                    // 0-100
  grade: ViralGrade;
  breakdown: {
    emotional_trigger:  ViralScoreFactor;  // weight: 0.22
    hook_quality:       ViralScoreFactor;  // weight: 0.18
    trend_alignment:    ViralScoreFactor;  // weight: 0.15
    brand_voice:        ViralScoreFactor;  // weight: 0.12
    optimal_length:     ViralScoreFactor;  // weight: 0.10
    media_relevance:    ViralScoreFactor;  // weight: 0.08
    hashtag_reach:      ViralScoreFactor;  // weight: 0.07
    timing:             ViralScoreFactor;  // weight: 0.05
    audience_fit:       ViralScoreFactor;  // weight: 0.03
  };
  improvements: Array<{
    factor: string;
    suggestion: string;
    estimatedGain: number;          // En points de score
  }>;
  optimalPublishTime: string;       // ISO 8601
  estimatedReach: { min: number; max: number };
  computedAt: string;               // ISO 8601
}


// ═══════════════════════════════════════════════════════
// types/brand-safety.ts
// ═══════════════════════════════════════════════════════
export type SafetyStatus = 'APPROVED' | 'WARNING' | 'BLOCKED';

export interface BrandSafetyCheck {
  passed: boolean;
  score?: number;
  violations?: string[];
  details?: string;
}

export interface BrandSafetyReport {
  overallStatus: SafetyStatus;
  checks: {
    toxicity:             BrandSafetyCheck & { score: number };
    brandGuidelines:      BrandSafetyCheck & { violations: string[] };
    competitiveMentions:  BrandSafetyCheck & { mentions: string[] };
    legalClaims:          BrandSafetyCheck & { flaggedClaims: string[] };
  };
  blockedReason: string | null;
  warnings: string[];
  overrideAllowed: boolean;
  checkedAt: string;               // ISO 8601
}


// ═══════════════════════════════════════════════════════
// types/analytics.ts
// ═══════════════════════════════════════════════════════
export interface PostMetrics {
  id: string;
  contentId: string;
  brandId: string;
  impressions: number;
  reach: number;
  likes: number;
  reposts: number;
  repliesCount: number;
  bookmarks: number;
  linkClicks: number;
  profileClicks: number;
  videoViews: number;
  engagementRate: number;
  totalEngagements: number;        // computed column
  snapshotAt: Date;
}

export interface MetricWithTrend {
  value: number;
  previousValue: number;
  changePercent: number;
  trend: 'up' | 'down' | 'stable';
}

export interface AnalyticsOverview {
  impressions: MetricWithTrend;
  reach: MetricWithTrend;
  engagementRate: MetricWithTrend;
  followersGained: MetricWithTrend;
  postsCount: number;
  avgViralScore: number;
}

export interface TimeSeriesPoint {
  date: string;                    // YYYY-MM-DD
  value: number;
}

export interface ContentWithMetrics extends Content {
  latestMetrics: PostMetrics | null;
}

export interface AIInsight {
  type: 'observation' | 'recommendation' | 'trend';
  title: string;
  body: string;
  impact: 'HIGH' | 'MEDIUM' | 'LOW';
  ctaLabel?: string;
  ctaHref?: string;
}


// ═══════════════════════════════════════════════════════
// types/notification.ts
// ═══════════════════════════════════════════════════════
export type NotificationType =
  | 'content_submitted' | 'content_approved' | 'content_rejected'
  | 'content_published' | 'content_failed' | 'trend_detected'
  | 'invite_received' | 'weekly_report';

export interface Notification {
  id: string;
  orgId: string;
  recipientId: string;
  type: NotificationType;
  title: string;
  body: string;
  metadata: Record<string, unknown>;
  isRead: boolean;
  readAt: Date | null;
  actionUrl: string | null;
  createdAt: Date;
  expiresAt: Date;
}
```

---

## 3. Prisma Schema Complet

```prisma
// prisma/schema.prisma

generator client {
  provider        = "prisma-client-js"
  previewFeatures = ["postgresqlExtensions"]
}

datasource db {
  provider   = "postgresql"
  url        = env("DATABASE_URL")
  directUrl  = env("DATABASE_DIRECT_URL")
  extensions = [pgcrypto, pg_trgm, btree_gin]
}

// ══════════════════════════════════════════════════
// ENUMS
// ══════════════════════════════════════════════════

enum OrgPlan {
  starter
  growth
  enterprise
}

enum MemberRole {
  OWNER
  BRAND_ADMIN
  CONTENT_MANAGER
  ANALYST
  VIEWER
}

enum InviteStatus {
  pending
  accepted
  expired
  revoked
}

enum SectorType {
  fintech
  telecom
  ecommerce
  healthtech
  edtech
  agritech
  media
  logistics
  other
}

enum ContentType {
  post
  thread
  carousel
  reply
}

enum ContentStatus {
  draft
  review
  approved
  scheduled
  published
  failed
  deleted
}

enum ContentIntent {
  awareness
  engagement
  conversion
  educational
}

enum ContentTone {
  professional
  casual
  bold
  educational
}

enum SafetyStatus {
  APPROVED
  WARNING
  BLOCKED
}

enum NotificationType {
  content_submitted
  content_approved
  content_rejected
  content_published
  content_failed
  trend_detected
  invite_received
  weekly_report
}

// ══════════════════════════════════════════════════
// MODELS
// ══════════════════════════════════════════════════

model Organization {
  id             String    @id @default(cuid())
  name           String
  slug           String    @unique
  plan           OrgPlan   @default(starter)
  stripeCustomer String?   @map("stripe_customer")
  settings       Json      @default("{}")
  isActive       Boolean   @default(true) @map("is_active")
  createdAt      DateTime  @default(now()) @map("created_at")
  updatedAt      DateTime  @updatedAt @map("updated_at")

  // Relations
  members        OrgMember[]
  brands         Brand[]
  invitations    Invitation[]
  notifications  Notification[]
  aiUsageLogs    AiUsageLog[]

  @@map("organizations")
}

model OrgMember {
  id        String     @id @default(cuid())
  orgId     String     @map("org_id")
  userId    String     @map("user_id")           // Clerk user_id
  role      MemberRole @default(VIEWER)
  isActive  Boolean    @default(true) @map("is_active")
  joinedAt  DateTime   @default(now()) @map("joined_at")
  updatedAt DateTime   @updatedAt @map("updated_at")

  // Relations
  org           Organization       @relation(fields: [orgId], references: [id], onDelete: Cascade)
  brandAccesses BrandMemberAccess[]

  @@unique([orgId, userId])
  @@index([userId])
  @@map("org_members")
}

model Invitation {
  id         String       @id @default(cuid())
  orgId      String       @map("org_id")
  email      String
  role       MemberRole   @default(VIEWER)
  token      String       @unique @default(cuid())
  status     InviteStatus @default(pending)
  invitedBy  String       @map("invited_by")
  expiresAt  DateTime     @map("expires_at")
  acceptedAt DateTime?    @map("accepted_at")
  createdAt  DateTime     @default(now()) @map("created_at")

  org Organization @relation(fields: [orgId], references: [id], onDelete: Cascade)

  @@index([token])
  @@index([email])
  @@index([orgId])
  @@map("invitations")
}

model Brand {
  id          String     @id @default(cuid())
  orgId       String     @map("org_id")
  name        String
  sector      SectorType
  language    String     @default("fr")
  description String?

  // Connexion X
  xAccountId       String?   @map("x_account_id")
  xHandle          String?   @map("x_handle")
  xDisplayName     String?   @map("x_display_name")
  xProfileImageUrl String?   @map("x_profile_image_url")
  xAccessToken     String?   @map("x_access_token")    // Encrypted AES-256-GCM
  xRefreshToken    String?   @map("x_refresh_token")   // Encrypted AES-256-GCM
  xTokenExpiresAt  DateTime? @map("x_token_expires_at")
  xConnectedAt     DateTime? @map("x_connected_at")
  xScopes          String[]  @default([]) @map("x_scopes")

  // Intelligence IA
  brandVoice        Json?     @map("brand_voice")
  brandVoiceUpdated DateTime? @map("brand_voice_updated")
  brandSafetyConfig Json      @default("{}") @map("brand_safety_config")

  // Audit
  auditReport   Json?     @map("audit_report")
  auditReportAt DateTime? @map("audit_report_at")

  // État
  isActive           Boolean  @default(true) @map("is_active")
  onboardingComplete Boolean  @default(false) @map("onboarding_complete")
  createdAt          DateTime @default(now()) @map("created_at")
  updatedAt          DateTime @updatedAt @map("updated_at")

  // Relations
  org           Organization       @relation(fields: [orgId], references: [id], onDelete: Cascade)
  contents      Content[]
  memberAccesses BrandMemberAccess[]
  dailyMetrics  BrandDailyMetric[]
  aiUsageLogs   AiUsageLog[]

  @@index([orgId])
  @@index([xAccountId])
  @@map("brands")
}

model BrandMemberAccess {
  id        String   @id @default(cuid())
  brandId   String   @map("brand_id")
  memberId  String   @map("member_id")
  grantedAt DateTime @default(now()) @map("granted_at")

  brand  Brand     @relation(fields: [brandId], references: [id], onDelete: Cascade)
  member OrgMember @relation(fields: [memberId], references: [id], onDelete: Cascade)

  @@unique([brandId, memberId])
  @@index([memberId])
  @@map("brand_member_access")
}

model Content {
  id      String @id @default(cuid())
  brandId String @map("brand_id")
  orgId   String @map("org_id")

  // Génération
  contentType      ContentType  @map("content_type")
  tone             ContentTone?
  intent           ContentIntent?
  generationPrompt String?      @map("generation_prompt")

  // Contenu
  body            String
  variants        Json?         // ContentVariant[]
  selectedVariant String        @default("A") @map("selected_variant")
  hashtags        String[]      @default([])
  mediaUrls       String[]      @default([]) @map("media_urls")

  // Scoring
  viralScore     Int?      @map("viral_score")     // 0-100
  viralBreakdown Json?     @map("viral_breakdown")
  viralScoredAt  DateTime? @map("viral_scored_at")

  // Safety
  safetyStatus  SafetyStatus @default(APPROVED) @map("safety_status")
  safetyReport  Json?        @map("safety_report")
  safetyOverride Boolean     @default(false) @map("safety_override")

  // Enrichissement
  visualSuggestion   String?  @map("visual_suggestion")
  estimatedReachMin  Int?     @map("estimated_reach_min")
  estimatedReachMax  Int?     @map("estimated_reach_max")
  optimalPublishTime String?  @map("optimal_publish_time")

  // Workflow
  status      ContentStatus @default(draft)
  scheduledAt DateTime?     @map("scheduled_at")
  publishedAt DateTime?     @map("published_at")
  xPostId     String?       @map("x_post_id")
  xThreadIds  String[]      @default([]) @map("x_thread_ids")

  // Attribution
  createdBy  String   @map("created_by")
  updatedBy  String?  @map("updated_by")
  approvedBy String?  @map("approved_by")
  approvedAt DateTime? @map("approved_at")
  rejectedBy String?  @map("rejected_by")
  rejectedAt DateTime? @map("rejected_at")
  rejectReason String? @map("reject_reason")

  version   Int      @default(1)
  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")
  deletedAt DateTime? @map("deleted_at")

  // Relations
  brand    Brand            @relation(fields: [brandId], references: [id], onDelete: Cascade)
  metrics  PostMetric[]
  versions ContentVersion[]
  comments ContentComment[]

  @@index([brandId, status, createdAt(sort: Desc)])
  @@index([orgId])
  @@index([scheduledAt], where: "status = 'scheduled'")
  @@index([createdBy])
  @@map("contents")
}

model ContentVersion {
  id        String   @id @default(cuid())
  contentId String   @map("content_id")
  version   Int
  body      String
  hashtags  String[]
  changedBy String   @map("changed_by")
  changedAt DateTime @default(now()) @map("changed_at")

  content Content @relation(fields: [contentId], references: [id], onDelete: Cascade)

  @@index([contentId, version(sort: Desc)])
  @@map("content_versions")
}

model ContentComment {
  id         String    @id @default(cuid())
  contentId  String    @map("content_id")
  authorId   String    @map("author_id")
  body       String
  isInternal Boolean   @default(true) @map("is_internal")
  createdAt  DateTime  @default(now()) @map("created_at")
  updatedAt  DateTime  @updatedAt @map("updated_at")
  deletedAt  DateTime? @map("deleted_at")

  content Content @relation(fields: [contentId], references: [id], onDelete: Cascade)

  @@index([contentId, createdAt])
  @@map("content_comments")
}

model PostMetric {
  id            String   @id @default(cuid())
  contentId     String   @map("content_id")
  brandId       String   @map("brand_id")
  impressions   BigInt   @default(0)
  reach         BigInt   @default(0)
  likes         Int      @default(0)
  reposts       Int      @default(0)
  repliesCount  Int      @default(0) @map("replies_count")
  bookmarks     Int      @default(0)
  linkClicks    Int      @default(0) @map("link_clicks")
  profileClicks Int      @default(0) @map("profile_clicks")
  videoViews    Int      @default(0) @map("video_views")
  engagementRate Decimal? @map("engagement_rate") @db.Decimal(7, 4)
  snapshotAt    DateTime @default(now()) @map("snapshot_at")

  content Content @relation(fields: [contentId], references: [id], onDelete: Cascade)

  @@index([brandId, snapshotAt(sort: Desc)])
  @@index([contentId, snapshotAt(sort: Desc)])
  @@map("post_metrics")
}

model BrandDailyMetric {
  id                  String   @id @default(cuid())
  brandId             String   @map("brand_id")
  metricDate          DateTime @map("metric_date") @db.Date
  totalImpressions    BigInt   @default(0) @map("total_impressions")
  totalReach          BigInt   @default(0) @map("total_reach")
  totalLikes          Int      @default(0) @map("total_likes")
  totalReposts        Int      @default(0) @map("total_reposts")
  totalReplies        Int      @default(0) @map("total_replies")
  avgEngagementRate   Decimal? @map("avg_engagement_rate") @db.Decimal(7, 4)
  postsPublished      Int      @default(0) @map("posts_published")
  avgViralScore       Decimal? @map("avg_viral_score") @db.Decimal(5, 2)
  followersCount      Int?     @map("followers_count")
  followersGained     Int?     @map("followers_gained")
  computedAt          DateTime @default(now()) @map("computed_at")

  brand Brand @relation(fields: [brandId], references: [id], onDelete: Cascade)

  @@unique([brandId, metricDate])
  @@index([metricDate(sort: Desc)])
  @@map("brand_daily_metrics")
}

model Notification {
  id          String           @id @default(cuid())
  orgId       String           @map("org_id")
  recipientId String           @map("recipient_id")
  type        NotificationType
  title       String
  body        String
  metadata    Json             @default("{}")
  isRead      Boolean          @default(false) @map("is_read")
  readAt      DateTime?        @map("read_at")
  actionUrl   String?          @map("action_url")
  createdAt   DateTime         @default(now()) @map("created_at")
  expiresAt   DateTime         @default(dbgenerated("NOW() + INTERVAL '30 days'")) @map("expires_at")

  org Organization @relation(fields: [orgId], references: [id], onDelete: Cascade)

  @@index([recipientId, isRead, createdAt(sort: Desc)])
  @@index([orgId, createdAt(sort: Desc)])
  @@map("notifications")
}

model AiUsageLog {
  id           String   @id @default(cuid())
  orgId        String   @map("org_id")
  brandId      String?  @map("brand_id")
  userId       String   @map("user_id")
  operation    String                           // 'content.generate' | 'viral.score'
  model        String                           // 'claude-opus-4' | 'gpt-4o'
  inputTokens  Int      @map("input_tokens")
  outputTokens Int      @map("output_tokens")
  costUsd      Decimal? @map("cost_usd") @db.Decimal(10, 6)
  latencyMs    Int?     @map("latency_ms")
  createdAt    DateTime @default(now()) @map("created_at")

  org   Organization @relation(fields: [orgId], references: [id], onDelete: Cascade)
  brand Brand?       @relation(fields: [brandId], references: [id])

  @@index([orgId, createdAt(sort: Desc)])
  @@map("ai_usage_logs")
}
```

---

## 4. Plan d'Implémentation des Microservices

### 4.1 Vue d'Ensemble — Ordre d'Implémentation

```
SPRINT 1 (Semaines 1-2) : Infrastructure + Auth
├── Setup mono-repo Turborepo
├── auth-service (Clerk)
├── PostgreSQL schema + migrations Prisma
└── Frontend shell (Next.js App Router + Sidebar)

SPRINT 2 (Semaines 3-4) : Brands + X OAuth
├── brand-service (CRUD)
├── X OAuth 2.0 PKCE flow
└── Frontend : Brand management + Onboarding steps 1-3

SPRINT 3 (Semaines 5-6) : Content Engine v1
├── content-engine (génération Claude, streaming SSE)
├── viral-score-service (scoring temps réel)
└── Frontend : Content Creator page

SPRINT 4 (Semaines 7-8) : Publisher + Safety
├── publisher-service (X API publication)
├── brand-safety-service (checks parallèles)
├── scheduler-service (BullMQ)
└── Frontend : Calendrier + workflow approbation

SPRINT 5 (Semaines 9-10) : Analytics + Notifications
├── analytics-service (fetch métriques X)
├── notification-service (email + in-app)
└── Frontend : Dashboard + Analytics page

SPRINT 6 (Semaines 11-12) : Onboarding + Polish
├── Brand Analysis IA (onboarding)
├── AI Insights (analytics)
└── QA, performance, sécurité, bug fixing
```

### 4.2 Microservice : auth-service

**Responsabilité :** Pont entre Clerk (auth externe) et la base de données BoostxAI (org/members).

```typescript
// apps/auth-service/src/auth.service.ts

import { Injectable } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { ClerkClient } from '@clerk/backend';

@Injectable()
export class AuthService {

  constructor(
    private prisma: PrismaService,
    private clerk: ClerkClient,
  ) {}

  // Appelé au premier login d'un utilisateur Clerk
  async initializeUser(clerkUserId: string, orgName?: string, inviteToken?: string): Promise<{
    org: Organization;
    member: OrgMember;
    isNew: boolean;
  }> {
    // 1. Vérifier si l'user a déjà une org (via org_members)
    const existingMembership = await this.prisma.orgMember.findFirst({
      where: { userId: clerkUserId, isActive: true },
      include: { org: true },
    });

    if (existingMembership) {
      return { org: existingMembership.org, member: existingMembership, isNew: false };
    }

    // 2. Si token d'invitation → rejoindre l'org existante
    if (inviteToken) {
      return this.acceptInvitation(clerkUserId, inviteToken);
    }

    // 3. Sinon → créer une nouvelle org
    const slug = await this.generateUniqueSlug(orgName ?? 'my-org');
    const org = await this.prisma.organization.create({
      data: {
        name: orgName ?? 'Mon Organisation',
        slug,
        plan: 'starter',
        settings: {
          requireApproval: false,
          maxBrands: 1,
          aiCreditsMonthly: 500,
          defaultTimezone: 'Africa/Dakar',
          defaultLanguage: 'fr',
        },
        members: {
          create: {
            userId: clerkUserId,
            role: 'OWNER',
          },
        },
      },
      include: { members: true },
    });

    return { org, member: org.members[0], isNew: true };
  }

  async acceptInvitation(clerkUserId: string, token: string) {
    const invite = await this.prisma.invitation.findUnique({
      where: { token, status: 'pending' },
      include: { org: true },
    });

    if (!invite || invite.expiresAt < new Date()) {
      throw new Error('INVITE_INVALID_OR_EXPIRED');
    }

    // Transaction : créer le membre + mettre à jour l'invitation
    const result = await this.prisma.$transaction(async (tx) => {
      const member = await tx.orgMember.create({
        data: { orgId: invite.orgId, userId: clerkUserId, role: invite.role },
      });
      await tx.invitation.update({
        where: { id: invite.id },
        data: { status: 'accepted', acceptedAt: new Date() },
      });
      return { org: invite.org, member };
    });

    return { ...result, isNew: false };
  }

  // Middleware JWT → set PostgreSQL settings pour RLS
  setRLSContext(orgId: string, userId: string, serviceRole?: string): string {
    return `
      SET LOCAL app.current_org_id = '${orgId}';
      SET LOCAL app.current_user_id = '${userId}';
      ${serviceRole ? `SET LOCAL app.service_role = '${serviceRole}';` : ''}
    `;
  }
}
```

### 4.3 Microservice : brand-service

**Responsabilité :** CRUD marques, gestion OAuth X, configuration Brand Voice/Safety.

```typescript
// apps/brand-service/src/x-oauth.service.ts

import { Injectable } from '@nestjs/common';
import * as crypto from 'crypto';

@Injectable()
export class XOAuthService {

  private readonly X_CLIENT_ID = process.env.X_CLIENT_ID!;
  private readonly X_CLIENT_SECRET = process.env.X_CLIENT_SECRET!;
  private readonly REDIRECT_URI = process.env.X_REDIRECT_URI!;

  // Générer l'URL d'autorisation X (PKCE flow)
  generateAuthUrl(brandId: string, orgId: string): { url: string; codeVerifier: string; state: string } {
    const codeVerifier = crypto.randomBytes(32).toString('base64url');
    const codeChallenge = crypto
      .createHash('sha256')
      .update(codeVerifier)
      .digest('base64url');

    const state = crypto.randomBytes(16).toString('hex');
    const params = new URLSearchParams({
      response_type: 'code',
      client_id: this.X_CLIENT_ID,
      redirect_uri: this.REDIRECT_URI,
      scope: 'tweet.read tweet.write users.read offline.access',
      state,
      code_challenge: codeChallenge,
      code_challenge_method: 'S256',
    });

    return {
      url: `https://twitter.com/i/oauth2/authorize?${params}`,
      codeVerifier,
      state,
    };
  }

  // Exchange authorization code → tokens
  async exchangeCode(code: string, codeVerifier: string): Promise<{
    accessToken: string;
    refreshToken: string;
    expiresAt: Date;
    xUserId: string;
    xHandle: string;
  }> {
    const tokenRes = await fetch('https://api.twitter.com/2/oauth2/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Authorization: `Basic ${Buffer.from(`${this.X_CLIENT_ID}:${this.X_CLIENT_SECRET}`).toString('base64')}`,
      },
      body: new URLSearchParams({
        code,
        grant_type: 'authorization_code',
        redirect_uri: this.REDIRECT_URI,
        code_verifier: codeVerifier,
      }),
    });

    const tokens = await tokenRes.json();

    // Récupérer le profil X
    const profileRes = await fetch('https://api.twitter.com/2/users/me?user.fields=name,username,profile_image_url', {
      headers: { Authorization: `Bearer ${tokens.access_token}` },
    });
    const profile = await profileRes.json();

    return {
      accessToken: tokens.access_token,
      refreshToken: tokens.refresh_token,
      expiresAt: new Date(Date.now() + tokens.expires_in * 1000),
      xUserId: profile.data.id,
      xHandle: profile.data.username,
    };
  }

  // Chiffrement AES-256-GCM des tokens
  encryptToken(plaintext: string): string {
    const key = Buffer.from(process.env.TOKEN_ENCRYPTION_KEY!, 'hex');
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
    const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
    const tag = cipher.getAuthTag();
    return Buffer.concat([iv, tag, encrypted]).toString('base64');
  }

  decryptToken(ciphertext: string): string {
    const key = Buffer.from(process.env.TOKEN_ENCRYPTION_KEY!, 'hex');
    const data = Buffer.from(ciphertext, 'base64');
    const iv = data.subarray(0, 12);
    const tag = data.subarray(12, 28);
    const encrypted = data.subarray(28);
    const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
    decipher.setAuthTag(tag);
    return decipher.update(encrypted) + decipher.final('utf8');
  }
}
```

### 4.4 Microservice : content-engine

**Responsabilité :** Orchestration de la génération IA, viral scoring, enrichissement.

```typescript
// apps/content-engine/src/generation.service.ts

import Anthropic from '@anthropic-ai/sdk';
import { Injectable } from '@nestjs/common';
import { BrandService } from './brand.service';
import { TrendService } from './trend.service';
import { ViralScoreService } from './viral-score.service';

@Injectable()
export class GenerationService {
  private readonly anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

  constructor(
    private brandService: BrandService,
    private trendService: TrendService,
    private viralScore: ViralScoreService,
  ) {}

  async *generateStream(params: GenerateParams): AsyncGenerator<SSEEvent> {
    // 1. Context Assembly
    const [brandContext, trends] = await Promise.all([
      this.brandService.getBrandContext(params.brandId),
      this.trendService.getTopTrends(params.brandId, 10),
    ]);

    // 2. Build dynamic system prompt
    const systemPrompt = this.buildSystemPrompt(brandContext, trends, params);

    // 3. Generate variantes en parallèle (yield events au fur et à mesure)
    const variantPromises = ['A', 'B', 'C'].slice(0, params.variantsCount).map(
      (variant) => this.generateVariant(variant as 'A' | 'B' | 'C', systemPrompt, params)
    );

    const variantGenerators = variantPromises.map((p, i) => ({ variant: (['A', 'B', 'C'] as const)[i], promise: p }));

    // Stream chaque variante
    for (const { variant, promise } of variantGenerators) {
      yield { event: 'variant_start', data: { variant } };

      const content = await promise;
      yield { event: 'variant_complete', data: { variant, content, charCount: content.length } };
    }

    // 4. Viral Scoring des variantes complètes
    yield { event: 'scoring_start', data: {} };

    const completedVariants = await Promise.all(variantGenerators.map(async ({ variant }) => ({
      variant,
      content: await variantGenerators.find(v => v.variant === variant)!.promise,
    })));

    for (const { variant, content } of completedVariants) {
      const score = await this.viralScore.compute({ content, brandId: params.brandId });
      yield { event: 'score_result', data: { variant, ...score } };
    }

    // 5. Enrichissement
    const bestVariant = completedVariants[0]; // Plus haut score
    yield {
      event: 'enrichment',
      data: {
        hashtags: await this.generateHashtags(bestVariant.content, brandContext),
        visualSuggestion: await this.generateVisualSuggestion(bestVariant.content, brandContext),
        estimatedReach: { min: 25000, max: 45000 },
      },
    };

    yield { event: 'done', data: {} };
  }

  private buildSystemPrompt(brand: BrandContext, trends: Trend[], params: GenerateParams): string {
    return `Tu es un expert en social media pour la marque ${brand.name}.

VOIX DE MARQUE :
- Ton : ${brand.voice.tone}
- Valeurs : ${brand.voice.values.join(', ')}
- Mots-clés signature : ${brand.voice.signatureKeywords.join(', ')}
- Langue principale : ${brand.voice.language}
- À éviter : ${brand.voice.avoidTopics.join(', ')}
- Mots interdits : ${brand.voice.forbiddenWords.join(', ')}

TENDANCES ACTUELLES PERTINENTES :
${trends.map(t => `- ${t.keyword} (${t.momentum}, pertinence: ${t.relevance})`).join('\n')}

TYPE DE CONTENU : ${params.contentType}
INTENTION : ${params.intent}
TON : ${params.tone}
${params.prompt ? `BRIEF DE L'ÉQUIPE : ${params.prompt}` : ''}

CONSIGNES ABSOLUES :
1. Le contenu doit refléter parfaitement la voix de la marque
2. Respecte strictement les mots interdits (aucune exception)
3. Pour un post X : maximum 280 caractères
4. L'accroche doit être dans les 15 premiers mots
5. Inclure un CTA implicite ou explicite
6. Langue : ${brand.voice.language === 'fr' ? 'Français uniquement' : brand.voice.language === 'en' ? 'English only' : 'Français principalement, anglais accepté'}`;
  }

  private async generateVariant(
    variant: 'A' | 'B' | 'C',
    systemPrompt: string,
    params: GenerateParams,
  ): Promise<string> {
    const variantInstructions = {
      A: 'Version directe et impactante. Accent sur la valeur immédiate.',
      B: 'Version narrative avec storytelling. Crée une connexion émotionnelle.',
      C: 'Version engageante avec question ou appel à la participation.',
    };

    const stream = await this.anthropic.messages.create({
      model: 'claude-opus-4-7',
      max_tokens: params.contentType === 'thread' ? 2000 : 500,
      stream: true,
      system: systemPrompt,
      messages: [{
        role: 'user',
        content: `Génère le contenu (variante ${variant} : ${variantInstructions[variant]}).
Réponds UNIQUEMENT avec le contenu, sans introduction ni commentaire.`,
      }],
    });

    let content = '';
    for await (const chunk of stream) {
      if (chunk.type === 'content_block_delta' && chunk.delta.type === 'text_delta') {
        content += chunk.delta.text;
      }
    }
    return content.trim();
  }
}
```

### 4.5 Microservice : publisher-service

**Responsabilité :** Publication fiable sur X avec retry, brand safety gate, et gestion des rate limits.

```typescript
// apps/publisher-service/src/publisher.service.ts

import { Injectable, Logger } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { PrismaService } from './prisma.service';
import { BrandSafetyService } from './brand-safety.service';
import { XApiService } from './x-api.service';
import { NotificationService } from './notification.service';

@Injectable()
export class PublisherService {
  private readonly logger = new Logger(PublisherService.name);

  constructor(
    @InjectQueue('publish') private publishQueue: Queue,
    private prisma: PrismaService,
    private safety: BrandSafetyService,
    private xApi: XApiService,
    private notifications: NotificationService,
  ) {}

  // Enqueue un job de publication (immédiat ou différé)
  async enqueuePublish(contentId: string, scheduledAt?: Date): Promise<string> {
    const delay = scheduledAt ? scheduledAt.getTime() - Date.now() : 0;

    const job = await this.publishQueue.add(
      'publish-content',
      { contentId },
      {
        delay: Math.max(0, delay),
        attempts: 3,
        backoff: { type: 'exponential', delay: 5000 },  // 5s, 25s, 125s
        removeOnComplete: { age: 86400 },               // Garder 24h
        removeOnFail: false,                            // Garder les échecs pour audit
      },
    );

    return job.id!;
  }

  // Worker — exécuté par BullMQ
  async processPublish(contentId: string): Promise<void> {
    // 1. Charger le contenu
    const content = await this.prisma.content.findUniqueOrThrow({
      where: { id: contentId },
      include: { brand: true },
    });

    if (content.status === 'published') {
      this.logger.warn(`Content ${contentId} already published, skipping`);
      return;
    }

    // 2. Brand Safety Gate (toujours vérifier avant publication)
    const safetyReport = await this.safety.check({
      content: content.body,
      brandId: content.brandId,
      config: content.brand.brandSafetyConfig as BrandSafetyConfig,
    });

    if (safetyReport.overallStatus === 'BLOCKED' && !content.safetyOverride) {
      await this.handleSafetyBlock(content, safetyReport);
      return;
    }

    // 3. Décrypter les tokens X
    const accessToken = this.xApi.decryptToken(content.brand.xAccessToken!);

    // 4. Publier selon le type
    let xPostId: string;
    let xThreadIds: string[] = [];

    if (content.contentType === 'thread') {
      ({ rootId: xPostId, allIds: xThreadIds } = await this.publishThread(
        content.body, accessToken, content.mediaUrls,
      ));
    } else {
      xPostId = await this.publishPost(content.body, accessToken, content.mediaUrls);
    }

    // 5. Mettre à jour la base de données
    await this.prisma.content.update({
      where: { id: contentId },
      data: {
        status: 'published',
        publishedAt: new Date(),
        xPostId,
        xThreadIds,
        safetyReport: safetyReport as any,
        safetyStatus: safetyReport.overallStatus,
      },
    });

    // 6. Notification succès
    await this.notifications.send({
      orgId: content.orgId,
      recipientId: content.createdBy,
      type: 'content_published',
      title: 'Post publié avec succès',
      body: `Votre post a été publié sur @${content.brand.xHandle}`,
      metadata: { contentId, xPostId, brandId: content.brandId },
      actionUrl: `/dashboard/content/${contentId}`,
    });

    this.logger.log(`Content ${contentId} published as tweet ${xPostId}`);
  }

  private async publishPost(body: string, accessToken: string, mediaUrls: string[]): Promise<string> {
    const response = await this.xApi.createTweet(accessToken, {
      text: body,
      media: mediaUrls.length > 0 ? { media_ids: await this.uploadMedia(mediaUrls, accessToken) } : undefined,
    });
    return response.data.id;
  }

  private async publishThread(
    body: string,
    accessToken: string,
    mediaUrls: string[],
  ): Promise<{ rootId: string; allIds: string[] }> {
    // Parser le thread (tweets séparés par "\n\n---\n\n")
    const tweets = body.split('\n\n---\n\n').filter(Boolean);
    const ids: string[] = [];
    let replyToId: string | undefined;

    for (const [i, tweetBody] of tweets.entries()) {
      const tweet = await this.xApi.createTweet(accessToken, {
        text: tweetBody.trim(),
        reply: replyToId ? { in_reply_to_tweet_id: replyToId } : undefined,
        media: i === 0 && mediaUrls.length > 0
          ? { media_ids: await this.uploadMedia(mediaUrls, accessToken) }
          : undefined,
      });
      ids.push(tweet.data.id);
      replyToId = tweet.data.id;
    }

    return { rootId: ids[0], allIds: ids };
  }

  private async handleSafetyBlock(content: any, report: BrandSafetyReport): Promise<void> {
    await this.prisma.content.update({
      where: { id: content.id },
      data: { status: 'failed', safetyReport: report as any, safetyStatus: 'BLOCKED' },
    });

    await this.notifications.send({
      orgId: content.orgId,
      recipientId: content.createdBy,
      type: 'content_failed',
      title: 'Publication bloquée par Brand Safety',
      body: `Le post a été bloqué : ${report.blockedReason}`,
      metadata: { contentId: content.id, safetyReport: report },
    });
  }
}
```

### 4.6 Microservice : brand-safety-service

```typescript
// apps/brand-safety-service/src/brand-safety.service.ts

import { Injectable } from '@nestjs/common';
import axios from 'axios';

@Injectable()
export class BrandSafetyService {

  async check(params: {
    content: string;
    brandId: string;
    config: BrandSafetyConfig;
  }): Promise<BrandSafetyReport> {
    // Exécution parallèle des 4 checks
    const [toxicity, guidelines, competitive, legal] = await Promise.all([
      this.checkToxicity(params.content),
      this.checkBrandGuidelines(params.content, params.config),
      this.checkCompetitiveMentions(params.content, params.config.competitors),
      this.checkLegalClaims(params.content),
    ]);

    const blockedChecks = [
      ...(params.config.strictMode && !guidelines.passed ? ['BRAND_GUIDELINES'] : []),
      ...(toxicity.score > 0.15 ? ['TOXICITY'] : []),
      ...(!competitive.passed ? ['COMPETITIVE_MENTION'] : []),
    ];

    const warningChecks = [
      ...(toxicity.score > 0.08 && toxicity.score <= 0.15 ? ['toxicity'] : []),
      ...(!legal.passed ? ['legal_claims'] : []),
    ];

    const overallStatus: SafetyStatus =
      blockedChecks.length > 0 ? 'BLOCKED' :
      warningChecks.length > 0 ? 'WARNING' : 'APPROVED';

    return {
      overallStatus,
      checks: {
        toxicity: { passed: toxicity.score < 0.15, score: toxicity.score },
        brandGuidelines: { passed: guidelines.passed, violations: guidelines.violations },
        competitiveMentions: { passed: competitive.passed, mentions: competitive.mentions },
        legalClaims: { passed: legal.passed, flaggedClaims: legal.flaggedClaims },
      },
      blockedReason: blockedChecks.length > 0
        ? `Bloqué par : ${blockedChecks.join(', ')}`
        : null,
      warnings: warningChecks,
      overrideAllowed: params.config.overrideAllowed,
      checkedAt: new Date().toISOString(),
    };
  }

  private async checkToxicity(content: string): Promise<{ score: number }> {
    try {
      const res = await axios.post(
        `https://commentanalyzer.googleapis.com/v1alpha1/comments:analyze?key=${process.env.PERSPECTIVE_API_KEY}`,
        {
          comment: { text: content },
          requestedAttributes: { TOXICITY: {}, SEVERE_TOXICITY: {}, IDENTITY_ATTACK: {} },
          languages: ['fr', 'en'],
        },
        { timeout: 2000 },
      );
      const score = Math.max(
        res.data.attributeScores.TOXICITY.summaryScore.value,
        res.data.attributeScores.SEVERE_TOXICITY.summaryScore.value,
      );
      return { score };
    } catch {
      return { score: 0 }; // Fail open — ne pas bloquer si Perspective est indisponible
    }
  }

  private checkBrandGuidelines(content: string, config: BrandSafetyConfig): {
    passed: boolean;
    violations: string[];
  } {
    const violations: string[] = [];
    const lowerContent = content.toLowerCase();

    for (const word of config.forbiddenWords) {
      if (lowerContent.includes(word.toLowerCase())) {
        violations.push(`Mot interdit : "${word}"`);
      }
    }

    for (const hashtag of config.blacklistedHashtags) {
      if (lowerContent.includes(hashtag.toLowerCase())) {
        violations.push(`Hashtag blacklisté : "${hashtag}"`);
      }
    }

    return { passed: violations.length === 0, violations };
  }

  private checkCompetitiveMentions(content: string, competitors: string[]): {
    passed: boolean;
    mentions: string[];
  } {
    const mentions: string[] = [];
    const lowerContent = content.toLowerCase();

    for (const competitor of competitors) {
      if (lowerContent.includes(competitor.toLowerCase())) {
        mentions.push(competitor);
      }
    }

    return { passed: mentions.length === 0, mentions };
  }

  private checkLegalClaims(content: string): { passed: boolean; flaggedClaims: string[] } {
    const LEGAL_PATTERNS = [
      /\bmeilleur\b/i, /\bn°\s*1\b/i, /\bgaranti\b/i, /\bsans risque\b/i,
      /\b#1\b/i, /\bleader\b/i, /\bunique\b/i, /\bexclusif\b/i,
    ];

    const flaggedClaims = LEGAL_PATTERNS
      .filter(pattern => pattern.test(content))
      .map(pattern => pattern.source);

    return { passed: flaggedClaims.length === 0, flaggedClaims };
  }
}
```

---

## 5. Tasks Techniques Prioritaires

### 5.1 Backlog Développeurs — Trié par Priorité

```
═══════════════════════════════════════════════════════════════
ÉPIC 1 : INFRASTRUCTURE (P0 — Sprint 1)
═══════════════════════════════════════════════════════════════
[ ] INFRA-01 — Setup mono-repo Turborepo avec apps/ et packages/
[ ] INFRA-02 — Configurer Docker Compose local (PostgreSQL 17, Redis 8)
[ ] INFRA-03 — Prisma : schema + migrations + seed
[ ] INFRA-04 — GitHub Actions CI : lint, typecheck, tests
[ ] INFRA-05 — Configurer Clerk (development + production)
[ ] INFRA-06 — Setup Supabase (PostgreSQL + Realtime)
[ ] INFRA-07 — BullMQ : queues config + workers bootstrap
[ ] INFRA-08 — Variables d'environnement : .env.example + validation Zod
[ ] INFRA-09 — tRPC v11 : setup router root, context, middleware

═══════════════════════════════════════════════════════════════
ÉPIC 2 : AUTH & ORG (P0 — Sprint 1)
═══════════════════════════════════════════════════════════════
[ ] AUTH-01 — Pages auth : /login, /signup (Clerk components)
[ ] AUTH-02 — Middleware Next.js : validation JWT Clerk sur routes /dashboard/*
[ ] AUTH-03 — tRPC middleware : injecter orgId + userId dans ctx
[ ] AUTH-04 — Prisma RLS helper : SET LOCAL app.* avant chaque query
[ ] AUTH-05 — auth.initializeUser() : création org après premier login
[ ] AUTH-06 — Invitation flow : email → accept → member creation
[ ] AUTH-07 — RBAC enforcement sur chaque procedure tRPC

═══════════════════════════════════════════════════════════════
ÉPIC 3 : BRAND SERVICE (P0 — Sprint 2)
═══════════════════════════════════════════════════════════════
[ ] BRAND-01 — CRUD brand : create, update, getById, list
[ ] BRAND-02 — X OAuth PKCE : /auth/x/connect → callback handler
[ ] BRAND-03 — Encryption/decryption tokens X (AES-256-GCM)
[ ] BRAND-04 — Stockage sécurisé tokens dans PostgreSQL (never in logs)
[ ] BRAND-05 — Brand Voice : endpoint pour lancer l'analyse IA
[ ] BRAND-06 — Brand Safety Config : UI + API CRUD
[ ] BRAND-07 — Limite par plan : check quota avant création brand

═══════════════════════════════════════════════════════════════
ÉPIC 4 : CONTENT ENGINE (P0 — Sprint 3)
═══════════════════════════════════════════════════════════════
[ ] CE-01 — Anthropic SDK : setup, retry, error handling
[ ] CE-02 — System prompt builder : injecter brand voice + trends
[ ] CE-03 — Streaming SSE endpoint : /api/content/stream/:id
[ ] CE-04 — Génération post (single tweet)
[ ] CE-05 — Génération thread (multi-tweet avec séparateurs)
[ ] CE-06 — Génération carrousel (JSON structuré slides)
[ ] CE-07 — 3 variantes parallèles : Promise.all + merge results
[ ] CE-08 — Enrichissement : hashtags, visual suggestion, timing
[ ] CE-09 — AI usage tracking : log tokens consommés
[ ] CE-10 — Quota check : bloquer si credits épuisés

═══════════════════════════════════════════════════════════════
ÉPIC 5 : VIRAL PREDICTOR (P0 — Sprint 3)
═══════════════════════════════════════════════════════════════
[ ] VP-01 — Viral Score engine : calcul des 9 facteurs
[ ] VP-02 — Hook quality analyzer (premiers 15 mots)
[ ] VP-03 — Brand voice consistency scorer (cosine similarity via embeddings)
[ ] VP-04 — Trend alignment scorer (intersection mots-clés/tendances)
[ ] VP-05 — Optimal length scorer (280 chars optimal pour post)
[ ] VP-06 — Grade computation (S/A/B/C/D/F)
[ ] VP-07 — Improvements generator (top 3 suggestions actionnables)
[ ] VP-08 — Caching Redis : score mis en cache 30s pour même contenu
[ ] VP-09 — Performance target : < 800ms P90

═══════════════════════════════════════════════════════════════
ÉPIC 6 : PUBLISHER (P0 — Sprint 4)
═══════════════════════════════════════════════════════════════
[ ] PUB-01 — X API client : POST /2/tweets avec retry
[ ] PUB-02 — Thread publisher : chaîne de tweets (reply_to_id)
[ ] PUB-03 — BullMQ worker : processPublish()
[ ] PUB-04 — Backoff exponentiel : 5s / 25s / 125s
[ ] PUB-05 — Rate limit handler : 429 → requeue +1h
[ ] PUB-06 — Token refresh automatique : si expiré, refresh avant publish
[ ] PUB-07 — Status updates Supabase Realtime : push à chaque étape
[ ] PUB-08 — SSE stream : /api/publish/stream/:jobId
[ ] PUB-09 — Success handler : update DB + notification

═══════════════════════════════════════════════════════════════
ÉPIC 7 : BRAND SAFETY (P1 — Sprint 4)
═══════════════════════════════════════════════════════════════
[ ] BS-01 — Perspective API integration (toxicity check)
[ ] BS-02 — Brand guidelines checker (forbidden words/hashtags)
[ ] BS-03 — Competitive mention guard (NER simple)
[ ] BS-04 — Legal claims checker (regex patterns)
[ ] BS-05 — Parallel execution : Promise.all sur les 4 checks
[ ] BS-06 — Override manuel : BRAND_ADMIN bypass avec log audit
[ ] BS-07 — Performance target : < 500ms P90

═══════════════════════════════════════════════════════════════
ÉPIC 8 : ANALYTICS (P1 — Sprint 5)
═══════════════════════════════════════════════════════════════
[ ] ANA-01 — BullMQ cron : analytics-fetch toutes les 15min
[ ] ANA-02 — X API : GET /2/tweets/:id avec public_metrics
[ ] ANA-03 — Upsert post_metrics (unique par content + heure)
[ ] ANA-04 — Calcul engagement_rate (likes+reposts+replies/impressions)
[ ] ANA-05 — brand_daily_metrics : cron quotidien à minuit
[ ] ANA-06 — tRPC analytics.getOverview : KPIs avec comparaison N-1
[ ] ANA-07 — tRPC analytics.getTimeSeries : données graphique
[ ] ANA-08 — Supabase Realtime : push update dashboard

═══════════════════════════════════════════════════════════════
ÉPIC 9 : FRONTEND (P0/P1 — Sprints 1-6)
═══════════════════════════════════════════════════════════════
[ ] FE-01 — Layout shell : Sidebar + main content area
[ ] FE-02 — Sidebar : brand selector, navigation, user area
[ ] FE-03 — Dashboard : 4 metric cards + graphique + activity feed
[ ] FE-04 — Content Creator : 3-colonnes, éditeur, viral score panel
[ ] FE-05 — Viral Score Meter : SVG arc animé (Framer Motion)
[ ] FE-06 — Streaming SSE hook : useContentStream()
[ ] FE-07 — Calendar : vue mois avec posts positionnés
[ ] FE-08 — Analytics page : KPIs + graphique interactif + table
[ ] FE-09 — Onboarding : 5 steps avec progress indicator
[ ] FE-10 — Notifications drawer : liste + mark as read
[ ] FE-11 — Settings : Brand Voice UI + Brand Safety config
[ ] FE-12 — Supabase Realtime : hook useRealtimeMetrics()

═══════════════════════════════════════════════════════════════
ÉPIC 10 : QUALITÉ & SÉCURITÉ (P0 — Sprint 6)
═══════════════════════════════════════════════════════════════
[ ] QA-01 — Tests RLS : vérifier isolation inter-tenant (Vitest)
[ ] QA-02 — Tests brand safety : edge cases (override, strict mode)
[ ] QA-03 — Tests publisher : mock X API, retry logic
[ ] QA-04 — Tests tRPC : tous les routers avec fixtures
[ ] QA-05 — Sentry setup : error tracking frontend + backend
[ ] QA-06 — Secrets scan : GitGuardian sur le repo
[ ] QA-07 — Rate limiting : middleware sur les endpoints génération IA
[ ] QA-08 — Input sanitization : toutes les mutations tRPC
```

---

## 6. Architecture Mono-Repo

### 6.1 Structure Turborepo

```
boostxai/
├── apps/
│   ├── web/                    # Next.js 15 (App Router)
│   │   ├── app/
│   │   │   ├── (auth)/
│   │   │   ├── (dashboard)/
│   │   │   ├── (marketing)/
│   │   │   └── api/
│   │   ├── components/
│   │   │   ├── ui/             # Design system components
│   │   │   ├── brand/
│   │   │   ├── content/
│   │   │   └── analytics/
│   │   ├── hooks/
│   │   ├── lib/
│   │   │   ├── trpc.ts
│   │   │   └── supabase.ts
│   │   └── store/              # Zustand stores
│   │
│   ├── api/                    # NestJS BFF (Backend For Frontend)
│   │   ├── src/
│   │   │   ├── trpc/           # tRPC routers
│   │   │   ├── auth/
│   │   │   ├── brand/
│   │   │   ├── content/
│   │   │   └── analytics/
│   │   └── prisma/             # Prisma schema + migrations
│   │
│   ├── content-engine/         # NestJS microservice
│   │   └── src/
│   │       ├── generation/
│   │       ├── viral-score/
│   │       └── trend/
│   │
│   ├── publisher/              # NestJS microservice
│   │   └── src/
│   │       ├── publisher/
│   │       ├── brand-safety/
│   │       └── x-api/
│   │
│   └── analytics-worker/       # NestJS worker (BullMQ)
│       └── src/
│           ├── metrics-fetch/
│           └── daily-compute/
│
├── packages/
│   ├── database/               # Prisma client partagé
│   │   ├── prisma/
│   │   │   ├── schema.prisma
│   │   │   └── migrations/
│   │   └── src/
│   │       ├── client.ts
│   │       └── rls.ts          # RLS context helpers
│   │
│   ├── types/                  # TypeScript types partagés
│   │   └── src/
│   │       ├── brand.ts
│   │       ├── content.ts
│   │       ├── analytics.ts
│   │       └── index.ts
│   │
│   ├── config/                 # Config partagée (ESLint, TS)
│   └── ui/                     # Design system (si extraction nécessaire)
│
├── turbo.json
├── package.json
└── pnpm-workspace.yaml
```

---

## 7. Variables d'Environnement

```bash
# .env.example — Toutes les variables requises

# ── DATABASE ──────────────────────────────────────────
DATABASE_URL="postgresql://postgres:password@localhost:5432/boostxai"
DATABASE_DIRECT_URL="postgresql://postgres:password@localhost:5432/boostxai"

# ── SUPABASE ──────────────────────────────────────────
NEXT_PUBLIC_SUPABASE_URL="https://xxx.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="eyJ..."
SUPABASE_SERVICE_ROLE_KEY="eyJ..."

# ── CLERK (AUTH) ──────────────────────────────────────
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY="pk_test_..."
CLERK_SECRET_KEY="sk_test_..."
CLERK_WEBHOOK_SECRET="whsec_..."

# ── X (TWITTER) API ───────────────────────────────────
X_CLIENT_ID="..."
X_CLIENT_SECRET="..."
X_REDIRECT_URI="http://localhost:3000/api/auth/x/callback"
# Clé de chiffrement des tokens X (hex, 32 bytes = 64 chars)
TOKEN_ENCRYPTION_KEY="a1b2c3d4e5f6...64hexchars..."

# ── IA ────────────────────────────────────────────────
ANTHROPIC_API_KEY="sk-ant-..."
OPENAI_API_KEY="sk-..."

# ── BRAND SAFETY ──────────────────────────────────────
PERSPECTIVE_API_KEY="AIza..."

# ── REDIS ─────────────────────────────────────────────
REDIS_URL="redis://localhost:6379"

# ── EMAIL (RESEND) ────────────────────────────────────
RESEND_API_KEY="re_..."
EMAIL_FROM="BoostxAI <noreply@boostxai.com>"

# ── MONITORING ────────────────────────────────────────
SENTRY_DSN="https://...@sentry.io/..."
NEXT_PUBLIC_SENTRY_DSN="https://...@sentry.io/..."

# ── APP ───────────────────────────────────────────────
NEXT_PUBLIC_APP_URL="http://localhost:3000"
NODE_ENV="development"
```

---

## 8. Plan de Test

### 8.1 Tests Critiques (must-pass avant merge)

```typescript
// tests/rls.test.ts — Test d'isolation multi-tenant (CRITIQUE)

describe('Row Level Security', () => {
  it('ne doit pas exposer les brands d\'une autre org', async () => {
    const orgA = await createTestOrg('org-a');
    const orgB = await createTestOrg('org-b');
    const brandA = await createTestBrand(orgA.id);

    // Requête avec contexte orgB
    const brands = await queryAsOrg(orgB.id, `SELECT * FROM brands`);
    expect(brands).not.toContainEqual(expect.objectContaining({ id: brandA.id }));
  });

  it('un CONTENT_MANAGER ne peut pas approuver du contenu', async () => {
    const { org, member } = await createTestMember('CONTENT_MANAGER');
    const content = await createTestContent(org.id);

    await expect(
      approveContentAs(member, content.id)
    ).rejects.toThrow('UNAUTHORIZED');
  });

  it('un membre ne peut pas voir les brands non assignées', async () => {
    const { org, member } = await createTestMember('ANALYST');
    const brand = await createTestBrand(org.id);
    // Ne pas assigner brand_member_access

    const result = await getBrandAs(member, brand.id);
    expect(result).toBeNull();
  });
});

// tests/publisher.test.ts — Test publication X
describe('Publisher Service', () => {
  it('doit retenter 3 fois en cas d\'erreur 500', async () => {
    const mockXApi = jest.fn()
      .mockRejectedValueOnce({ status: 500 })
      .mockRejectedValueOnce({ status: 500 })
      .mockResolvedValueOnce({ data: { id: 'tweet_123' } });

    const result = await publishWithRetry('content_id', mockXApi);
    expect(mockXApi).toHaveBeenCalledTimes(3);
    expect(result.xPostId).toBe('tweet_123');
  });

  it('doit bloquer si brand safety BLOCKED', async () => {
    const safetyService = { check: jest.fn().mockResolvedValue({ overallStatus: 'BLOCKED' }) };
    await expect(processPublish('content_id', { safetyService }))
      .rejects.toThrow('SAFETY_BLOCKED');
  });
});

// tests/viral-score.test.ts
describe('Viral Score', () => {
  it('doit retourner un score entre 0 et 100', async () => {
    const result = await computeViralScore({ content: 'Test content', brandId: 'brd_test' });
    expect(result.score).toBeGreaterThanOrEqual(0);
    expect(result.score).toBeLessThanOrEqual(100);
  });

  it('doit répondre en moins de 800ms', async () => {
    const start = Date.now();
    await computeViralScore({ content: 'Test content', brandId: 'brd_test' });
    expect(Date.now() - start).toBeLessThan(800);
  });

  it('doit assigner grade S pour score >= 90', async () => {
    const result = { score: 92, ...computeGrade(92) };
    expect(result.grade).toBe('S');
  });
});
```

### 8.2 Checklist QA Avant Beta Launch

```
SÉCURITÉ :
☐ Tokens X jamais exposés dans les logs, réponses API, ou erreurs
☐ RLS : tests d'isolation inter-tenant réussis (100%)
☐ Rate limiting sur les endpoints de génération IA (max 10 req/min/user)
☐ Input validation : toutes les mutations tRPC validées par Zod
☐ CSRF protection : headers vérifiés sur mutations
☐ Headers sécurité : X-Frame-Options, CSP, HSTS

FONCTIONNEL :
☐ Génération post → publication X : flow complet E2E testé
☐ Thread 5 tweets publié correctement (ordre + reply_to_id)
☐ Workflow approbation : DRAFT → REVIEW → APPROVED → PUBLISHED
☐ Brand Safety : contenu toxique bloqué avant publication
☐ Scheduling : job BullMQ déclenché à l'heure exacte (±30s)
☐ Métriques X : fetch correct, engagementRate calculé

PERFORMANCE :
☐ Génération contenu < 4s (P90) — mesuré sur 50 requêtes
☐ Viral Score < 800ms (P90)
☐ Dashboard LCP < 2.5s (Chrome DevTools)
☐ API gateway latence < 200ms (P95) hors génération IA

DONNÉES :
☐ Aucun org_id null dans contents, brands, post_metrics
☐ Tokens X chiffrés (vérification colonne != plaintext)
☐ audit_logs : INSERT unique, pas de UPDATE/DELETE possible
☐ brand_voice : JSON valide et typé
```

---

*Document préparé par : Architecture Team BoostxAI*  
*Destinataire : Équipe développement — Sprint Planning Phase 1*  
*Classification : CONFIDENTIEL — Ne pas distribuer*
