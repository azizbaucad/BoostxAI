-- BoostxAI — Initial Schema (Phase 1 + 2 + 3 combined)
-- Created as a single migration for fresh database deployment

-- ── Enums ───────────────────────────────────────────────────────────────────

CREATE TYPE "UserRole" AS ENUM ('OWNER', 'ADMIN', 'EDITOR', 'VIEWER');

CREATE TYPE "Plan" AS ENUM ('FREE', 'STARTER', 'PRO', 'ENTERPRISE');

CREATE TYPE "ContentStatus" AS ENUM (
  'DRAFT', 'GENERATING', 'READY', 'REVIEW', 'APPROVED',
  'SCHEDULED', 'PUBLISHING', 'PUBLISHED', 'FAILED', 'ARCHIVED'
);

CREATE TYPE "ContentType" AS ENUM ('TWEET', 'THREAD', 'REPLY', 'QUOTE');

CREATE TYPE "BrandSafetyLevel" AS ENUM ('SAFE', 'CAUTION', 'BLOCKED');

CREATE TYPE "QueueJobStatus" AS ENUM ('PENDING', 'ACTIVE', 'COMPLETED', 'FAILED', 'DELAYED');

CREATE TYPE "SubscriptionStatus" AS ENUM (
  'TRIALING', 'ACTIVE', 'PAST_DUE', 'CANCELED',
  'INCOMPLETE', 'INCOMPLETE_EXPIRED', 'PAUSED'
);

CREATE TYPE "CreditOperation" AS ENUM ('GRANT', 'CONSUME', 'REFUND', 'EXPIRE');

-- ── Organization ─────────────────────────────────────────────────────────────

CREATE TABLE "Organization" (
  "id"                   TEXT NOT NULL PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "name"                 TEXT NOT NULL,
  "slug"                 TEXT NOT NULL UNIQUE,
  "plan"                 "Plan" NOT NULL DEFAULT 'FREE',
  "logoUrl"              TEXT,
  "x_api_keys"           JSONB,
  "settings"             JSONB NOT NULL DEFAULT '{}',
  "createdAt"            TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt"            TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "monthlyContentLimit"  INTEGER NOT NULL DEFAULT 10,
  "contentUsedThisMonth" INTEGER NOT NULL DEFAULT 0,
  "quotaResetAt"         TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "stripe_customer_id"   TEXT UNIQUE,
  "stripe_subscription_id" TEXT UNIQUE,
  "subscriptionStatus"   "SubscriptionStatus",
  "currentPeriodEnd"     TIMESTAMP(3),
  "aiCreditsBalance"     INTEGER NOT NULL DEFAULT 0,
  "aiCreditsUsed"        INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX "Organization_slug_idx" ON "Organization"("slug");
CREATE INDEX "Organization_stripe_customer_id_idx" ON "Organization"("stripe_customer_id");

-- ── User ─────────────────────────────────────────────────────────────────────

CREATE TABLE "User" (
  "id"            TEXT NOT NULL PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "email"         TEXT NOT NULL UNIQUE,
  "passwordHash"  TEXT,
  "name"          TEXT,
  "avatarUrl"     TEXT,
  "emailVerified" BOOLEAN NOT NULL DEFAULT false,
  "createdAt"     TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt"     TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "lastLoginAt"   TIMESTAMP(3)
);

CREATE INDEX "User_email_idx" ON "User"("email");

-- ── OrganizationMember ────────────────────────────────────────────────────────

CREATE TABLE "OrganizationMember" (
  "id"             TEXT NOT NULL PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "organizationId" TEXT NOT NULL,
  "userId"         TEXT NOT NULL,
  "role"           "UserRole" NOT NULL DEFAULT 'EDITOR',
  "joinedAt"       TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "OrganizationMember_organizationId_fkey"
    FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE,
  CONSTRAINT "OrganizationMember_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE,
  CONSTRAINT "OrganizationMember_organizationId_userId_key"
    UNIQUE ("organizationId", "userId")
);

CREATE INDEX "OrganizationMember_organizationId_idx" ON "OrganizationMember"("organizationId");
CREATE INDEX "OrganizationMember_userId_idx" ON "OrganizationMember"("userId");

-- ── Session ───────────────────────────────────────────────────────────────────

CREATE TABLE "Session" (
  "id"           TEXT NOT NULL PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "userId"       TEXT NOT NULL,
  "refreshToken" TEXT NOT NULL UNIQUE,
  "expiresAt"    TIMESTAMP(3) NOT NULL,
  "createdAt"    TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "ipAddress"    TEXT,
  "userAgent"    TEXT,
  CONSTRAINT "Session_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE
);

CREATE INDEX "Session_userId_idx" ON "Session"("userId");
CREATE INDEX "Session_refreshToken_idx" ON "Session"("refreshToken");

-- ── Invite ────────────────────────────────────────────────────────────────────

CREATE TABLE "Invite" (
  "id"             TEXT NOT NULL PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "organizationId" TEXT NOT NULL,
  "email"          TEXT NOT NULL,
  "role"           "UserRole" NOT NULL DEFAULT 'EDITOR',
  "token"          TEXT NOT NULL UNIQUE DEFAULT gen_random_uuid()::text,
  "expiresAt"      TIMESTAMP(3) NOT NULL,
  "acceptedAt"     TIMESTAMP(3),
  "createdAt"      TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Invite_organizationId_fkey"
    FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE
);

CREATE INDEX "Invite_token_idx" ON "Invite"("token");
CREATE INDEX "Invite_organizationId_idx" ON "Invite"("organizationId");

-- ── Brand ─────────────────────────────────────────────────────────────────────

CREATE TABLE "Brand" (
  "id"             TEXT NOT NULL PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "organizationId" TEXT NOT NULL,
  "name"           TEXT NOT NULL,
  "handle"         TEXT,
  "industry"       TEXT,
  "logoUrl"        TEXT,
  "colorPrimary"   TEXT,
  "isActive"       BOOLEAN NOT NULL DEFAULT true,
  "createdAt"      TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt"      TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Brand_organizationId_fkey"
    FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE
);

CREATE INDEX "Brand_organizationId_idx" ON "Brand"("organizationId");
CREATE INDEX "Brand_organizationId_isActive_idx" ON "Brand"("organizationId", "isActive");

-- ── BrandVoice ────────────────────────────────────────────────────────────────

CREATE TABLE "BrandVoice" (
  "id"           TEXT NOT NULL PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "brandId"      TEXT NOT NULL UNIQUE,
  "tone"         TEXT NOT NULL DEFAULT 'professional',
  "personality"  TEXT[] NOT NULL DEFAULT '{}',
  "keywords"     TEXT[] NOT NULL DEFAULT '{}',
  "forbidden"    TEXT[] NOT NULL DEFAULT '{}',
  "examples"     TEXT[] NOT NULL DEFAULT '{}',
  "language"     TEXT NOT NULL DEFAULT 'fr',
  "systemPrompt" TEXT,
  "updatedAt"    TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "BrandVoice_brandId_fkey"
    FOREIGN KEY ("brandId") REFERENCES "Brand"("id") ON DELETE CASCADE
);

-- ── XAccount ─────────────────────────────────────────────────────────────────

CREATE TABLE "XAccount" (
  "id"               TEXT NOT NULL PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "userId"           TEXT NOT NULL,
  "brandId"          TEXT UNIQUE,
  "xUserId"          TEXT NOT NULL UNIQUE,
  "xUsername"        TEXT NOT NULL,
  "xName"            TEXT,
  "xAvatarUrl"       TEXT,
  "access_token_enc"  TEXT NOT NULL,
  "refresh_token_enc" TEXT,
  "tokenExpiresAt"   TIMESTAMP(3),
  "scope"            TEXT[] NOT NULL DEFAULT '{}',
  "connectedAt"      TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt"        TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "XAccount_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE,
  CONSTRAINT "XAccount_brandId_fkey"
    FOREIGN KEY ("brandId") REFERENCES "Brand"("id")
);

CREATE INDEX "XAccount_userId_idx" ON "XAccount"("userId");
CREATE INDEX "XAccount_xUserId_idx" ON "XAccount"("xUserId");

-- ── Content ───────────────────────────────────────────────────────────────────

CREATE TABLE "Content" (
  "id"           TEXT NOT NULL PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "brandId"      TEXT NOT NULL,
  "createdById"  TEXT,
  "approvedById" TEXT,
  "type"         "ContentType" NOT NULL DEFAULT 'TWEET',
  "status"       "ContentStatus" NOT NULL DEFAULT 'DRAFT',
  "prompt"       TEXT,
  "rawText"      TEXT,
  "finalText"    TEXT,
  "thread"       JSONB,
  "variants"     JSONB,
  "hashtags"     TEXT[] NOT NULL DEFAULT '{}',
  "mediaUrls"    TEXT[] NOT NULL DEFAULT '{}',
  "viralScore"   INTEGER,
  "safetyLevel"  "BrandSafetyLevel",
  "safetyFlags"  TEXT[] NOT NULL DEFAULT '{}',
  "aiModel"      TEXT,
  "tokensUsed"   INTEGER,
  "generatedAt"  TIMESTAMP(3),
  "scheduledAt"  TIMESTAMP(3),
  "publishedAt"  TIMESTAMP(3),
  "createdAt"    TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt"    TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "xPostId"      TEXT,
  "xPostUrl"     TEXT,
  CONSTRAINT "Content_brandId_fkey"
    FOREIGN KEY ("brandId") REFERENCES "Brand"("id") ON DELETE CASCADE,
  CONSTRAINT "Content_createdById_fkey"
    FOREIGN KEY ("createdById") REFERENCES "User"("id"),
  CONSTRAINT "Content_approvedById_fkey"
    FOREIGN KEY ("approvedById") REFERENCES "User"("id")
);

CREATE INDEX "Content_brandId_idx" ON "Content"("brandId");
CREATE INDEX "Content_brandId_status_idx" ON "Content"("brandId", "status");
CREATE INDEX "Content_status_createdAt_idx" ON "Content"("status", "createdAt");
CREATE INDEX "Content_brandId_scheduledAt_idx" ON "Content"("brandId", "scheduledAt");

-- ── ScheduledPost ─────────────────────────────────────────────────────────────

CREATE TABLE "ScheduledPost" (
  "id"          TEXT NOT NULL PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "contentId"   TEXT NOT NULL UNIQUE,
  "brandId"     TEXT NOT NULL,
  "scheduledAt" TIMESTAMP(3) NOT NULL,
  "status"      "QueueJobStatus" NOT NULL DEFAULT 'PENDING',
  "jobId"       TEXT,
  "attempts"    INTEGER NOT NULL DEFAULT 0,
  "lastError"   TEXT,
  "publishedAt" TIMESTAMP(3),
  "createdAt"   TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt"   TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "ScheduledPost_contentId_fkey"
    FOREIGN KEY ("contentId") REFERENCES "Content"("id") ON DELETE CASCADE,
  CONSTRAINT "ScheduledPost_brandId_fkey"
    FOREIGN KEY ("brandId") REFERENCES "Brand"("id") ON DELETE CASCADE
);

CREATE INDEX "ScheduledPost_brandId_idx" ON "ScheduledPost"("brandId");
CREATE INDEX "ScheduledPost_scheduledAt_status_idx" ON "ScheduledPost"("scheduledAt", "status");

-- ── AnalyticsEntry ────────────────────────────────────────────────────────────

CREATE TABLE "AnalyticsEntry" (
  "id"              TEXT NOT NULL PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "brandId"         TEXT NOT NULL,
  "contentId"       TEXT,
  "date"            DATE NOT NULL,
  "impressions"     INTEGER NOT NULL DEFAULT 0,
  "reach"           INTEGER NOT NULL DEFAULT 0,
  "engagements"     INTEGER NOT NULL DEFAULT 0,
  "likes"           INTEGER NOT NULL DEFAULT 0,
  "retweets"        INTEGER NOT NULL DEFAULT 0,
  "replies"         INTEGER NOT NULL DEFAULT 0,
  "clicks"          INTEGER NOT NULL DEFAULT 0,
  "profileVisits"   INTEGER NOT NULL DEFAULT 0,
  "followerCount"   INTEGER NOT NULL DEFAULT 0,
  "engagementRate"  DOUBLE PRECISION NOT NULL DEFAULT 0,
  "syncedAt"        TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "AnalyticsEntry_brandId_fkey"
    FOREIGN KEY ("brandId") REFERENCES "Brand"("id") ON DELETE CASCADE,
  CONSTRAINT "AnalyticsEntry_contentId_fkey"
    FOREIGN KEY ("contentId") REFERENCES "Content"("id"),
  CONSTRAINT "AnalyticsEntry_brandId_date_contentId_key"
    UNIQUE ("brandId", "date", "contentId")
);

CREATE INDEX "AnalyticsEntry_brandId_date_idx" ON "AnalyticsEntry"("brandId", "date");
CREATE INDEX "AnalyticsEntry_contentId_idx" ON "AnalyticsEntry"("contentId");

-- ── ViralScore ────────────────────────────────────────────────────────────────

CREATE TABLE "ViralScore" (
  "id"              TEXT NOT NULL PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "contentId"       TEXT NOT NULL,
  "totalScore"      INTEGER NOT NULL,
  "hookScore"       INTEGER NOT NULL,
  "emotionScore"    INTEGER NOT NULL,
  "trendScore"      INTEGER NOT NULL,
  "brandVoiceScore" INTEGER NOT NULL,
  "clarityScore"    INTEGER NOT NULL,
  "ctaScore"        INTEGER NOT NULL,
  "timingScore"     INTEGER NOT NULL,
  "audienceScore"   INTEGER NOT NULL,
  "breakdown"       JSONB NOT NULL,
  "recommendations" JSONB NOT NULL,
  "calculatedAt"    TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "ViralScore_contentId_fkey"
    FOREIGN KEY ("contentId") REFERENCES "Content"("id") ON DELETE CASCADE
);

CREATE INDEX "ViralScore_contentId_idx" ON "ViralScore"("contentId");

-- ── BrandSafetyRule ───────────────────────────────────────────────────────────

CREATE TABLE "BrandSafetyRule" (
  "id"          TEXT NOT NULL PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "brandId"     TEXT NOT NULL,
  "type"        TEXT NOT NULL,
  "pattern"     TEXT NOT NULL,
  "severity"    TEXT NOT NULL DEFAULT 'medium',
  "description" TEXT,
  "isActive"    BOOLEAN NOT NULL DEFAULT true,
  "createdAt"   TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "BrandSafetyRule_brandId_fkey"
    FOREIGN KEY ("brandId") REFERENCES "Brand"("id") ON DELETE CASCADE
);

CREATE INDEX "BrandSafetyRule_brandId_idx" ON "BrandSafetyRule"("brandId");

-- ── AuditLog ─────────────────────────────────────────────────────────────────

CREATE TABLE "AuditLog" (
  "id"         TEXT NOT NULL PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "userId"     TEXT,
  "action"     TEXT NOT NULL,
  "resource"   TEXT NOT NULL,
  "resourceId" TEXT,
  "metadata"   JSONB,
  "ipAddress"  TEXT,
  "userAgent"  TEXT,
  "createdAt"  TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "AuditLog_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "User"("id")
);

CREATE INDEX "AuditLog_userId_idx" ON "AuditLog"("userId");
CREATE INDEX "AuditLog_resource_resourceId_idx" ON "AuditLog"("resource", "resourceId");
CREATE INDEX "AuditLog_createdAt_idx" ON "AuditLog"("createdAt");

-- ── Subscription ─────────────────────────────────────────────────────────────

CREATE TABLE "Subscription" (
  "id"                 TEXT NOT NULL PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "organizationId"     TEXT NOT NULL,
  "stripe_sub_id"      TEXT NOT NULL UNIQUE,
  "stripe_price_id"    TEXT NOT NULL,
  "plan"               "Plan" NOT NULL,
  "status"             "SubscriptionStatus" NOT NULL,
  "currentPeriodStart" TIMESTAMP(3) NOT NULL,
  "currentPeriodEnd"   TIMESTAMP(3) NOT NULL,
  "cancelAtPeriodEnd"  BOOLEAN NOT NULL DEFAULT false,
  "canceledAt"         TIMESTAMP(3),
  "trialStart"         TIMESTAMP(3),
  "trialEnd"           TIMESTAMP(3),
  "metadata"           JSONB,
  "createdAt"          TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt"          TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Subscription_organizationId_fkey"
    FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE
);

CREATE INDEX "Subscription_organizationId_idx" ON "Subscription"("organizationId");
CREATE INDEX "Subscription_stripe_sub_id_idx" ON "Subscription"("stripe_sub_id");
CREATE INDEX "Subscription_organizationId_status_idx" ON "Subscription"("organizationId", "status");

-- ── CreditLedger ─────────────────────────────────────────────────────────────

CREATE TABLE "CreditLedger" (
  "id"             TEXT NOT NULL PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "organizationId" TEXT NOT NULL,
  "operation"      "CreditOperation" NOT NULL,
  "amount"         INTEGER NOT NULL,
  "balanceAfter"   INTEGER NOT NULL,
  "description"    TEXT,
  "metadata"       JSONB,
  "createdAt"      TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "CreditLedger_organizationId_fkey"
    FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE
);

CREATE INDEX "CreditLedger_organizationId_idx" ON "CreditLedger"("organizationId");
CREATE INDEX "CreditLedger_organizationId_createdAt_idx" ON "CreditLedger"("organizationId", "createdAt");

-- ── ContentReview ─────────────────────────────────────────────────────────────

CREATE TABLE "ContentReview" (
  "id"         TEXT NOT NULL PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "contentId"  TEXT NOT NULL UNIQUE,
  "reviewerId" TEXT NOT NULL,
  "status"     TEXT NOT NULL DEFAULT 'PENDING',
  "comment"    TEXT,
  "reviewedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "ContentReview_contentId_fkey"
    FOREIGN KEY ("contentId") REFERENCES "Content"("id") ON DELETE CASCADE,
  CONSTRAINT "ContentReview_reviewerId_fkey"
    FOREIGN KEY ("reviewerId") REFERENCES "User"("id")
);

CREATE INDEX "ContentReview_contentId_idx" ON "ContentReview"("contentId");
CREATE INDEX "ContentReview_reviewerId_idx" ON "ContentReview"("reviewerId");

-- ── Row-Level Security (Neon multi-tenant isolation) ─────────────────────────

ALTER TABLE "Content"        ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Brand"          ENABLE ROW LEVEL SECURITY;
ALTER TABLE "AnalyticsEntry" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ViralScore"     ENABLE ROW LEVEL SECURITY;
ALTER TABLE "CreditLedger"   ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Subscription"   ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ContentReview"  ENABLE ROW LEVEL SECURITY;

-- RLS policies (app sets SET LOCAL app.current_org_id = '...' per transaction)

CREATE POLICY "org_isolation_brand" ON "Brand"
  USING ("organizationId" = current_setting('app.current_org_id', TRUE));

CREATE POLICY "org_isolation_content" ON "Content"
  USING (
    "brandId" IN (
      SELECT id FROM "Brand"
      WHERE "organizationId" = current_setting('app.current_org_id', TRUE)
    )
  );

CREATE POLICY "org_isolation_analytics" ON "AnalyticsEntry"
  USING (
    "brandId" IN (
      SELECT id FROM "Brand"
      WHERE "organizationId" = current_setting('app.current_org_id', TRUE)
    )
  );

CREATE POLICY "org_isolation_viral" ON "ViralScore"
  USING (
    "contentId" IN (
      SELECT c.id FROM "Content" c
      JOIN "Brand" b ON b.id = c."brandId"
      WHERE b."organizationId" = current_setting('app.current_org_id', TRUE)
    )
  );

CREATE POLICY "org_isolation_credit" ON "CreditLedger"
  USING ("organizationId" = current_setting('app.current_org_id', TRUE));

CREATE POLICY "org_isolation_subscription" ON "Subscription"
  USING ("organizationId" = current_setting('app.current_org_id', TRUE));

CREATE POLICY "org_isolation_review" ON "ContentReview"
  USING (
    "contentId" IN (
      SELECT c.id FROM "Content" c
      JOIN "Brand" b ON b.id = c."brandId"
      WHERE b."organizationId" = current_setting('app.current_org_id', TRUE)
    )
  );
