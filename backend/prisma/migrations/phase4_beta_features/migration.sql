-- Phase 4 Migration: Beta Features (Waitlist, InviteCodes, FeatureFlags)

-- ── New Enums ───────────────────────────────────────────────────────────────

CREATE TYPE "WaitlistStatus" AS ENUM ('PENDING', 'INVITED', 'REGISTERED', 'REJECTED');

CREATE TYPE "FeatureFlagType" AS ENUM ('BOOLEAN', 'PERCENTAGE', 'ALLOWLIST');

-- ── Waitlist ────────────────────────────────────────────────────────────────

CREATE TABLE "Waitlist" (
  "id"           TEXT NOT NULL PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "email"        TEXT NOT NULL UNIQUE,
  "firstName"    TEXT,
  "lastName"     TEXT,
  "company"      TEXT,
  "useCase"      TEXT,
  "referralCode" TEXT,
  "status"       "WaitlistStatus" NOT NULL DEFAULT 'PENDING',
  "position"     INTEGER NOT NULL DEFAULT 0,
  "invitedAt"    TIMESTAMP(3),
  "registeredAt" TIMESTAMP(3),
  "createdAt"    TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt"    TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX "Waitlist_status_idx" ON "Waitlist"("status");
CREATE INDEX "Waitlist_email_idx" ON "Waitlist"("email");

-- ── BetaInviteCode ──────────────────────────────────────────────────────────

CREATE TABLE "BetaInviteCode" (
  "id"          TEXT NOT NULL PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "code"        TEXT NOT NULL UNIQUE DEFAULT gen_random_uuid()::text,
  "email"       TEXT,
  "waitlistId"  TEXT,
  "usedAt"      TIMESTAMP(3),
  "usedByEmail" TEXT,
  "expiresAt"   TIMESTAMP(3) NOT NULL,
  "createdAt"   TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "BetaInviteCode_waitlistId_fkey"
    FOREIGN KEY ("waitlistId") REFERENCES "Waitlist"("id")
);

CREATE INDEX "BetaInviteCode_code_idx" ON "BetaInviteCode"("code");
CREATE INDEX "BetaInviteCode_email_idx" ON "BetaInviteCode"("email");

-- ── InviteCode (team invite codes) ─────────────────────────────────────────

CREATE TABLE "InviteCode" (
  "id"             TEXT NOT NULL PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "code"           TEXT NOT NULL UNIQUE DEFAULT gen_random_uuid()::text,
  "organizationId" TEXT NOT NULL,
  "createdById"    TEXT NOT NULL,
  "usedById"       TEXT UNIQUE,
  "email"          TEXT,
  "role"           "UserRole" NOT NULL DEFAULT 'EDITOR',
  "expiresAt"      TIMESTAMP(3) NOT NULL,
  "usedAt"         TIMESTAMP(3),
  "createdAt"      TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "InviteCode_organizationId_fkey"
    FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE,
  CONSTRAINT "InviteCode_createdById_fkey"
    FOREIGN KEY ("createdById") REFERENCES "User"("id"),
  CONSTRAINT "InviteCode_usedById_fkey"
    FOREIGN KEY ("usedById") REFERENCES "User"("id")
);

CREATE INDEX "InviteCode_code_idx" ON "InviteCode"("code");
CREATE INDEX "InviteCode_organizationId_idx" ON "InviteCode"("organizationId");

-- ── FeatureFlag ─────────────────────────────────────────────────────────────

CREATE TABLE "FeatureFlag" (
  "id"          TEXT NOT NULL PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "key"         TEXT NOT NULL UNIQUE,
  "name"        TEXT NOT NULL,
  "description" TEXT,
  "type"        "FeatureFlagType" NOT NULL DEFAULT 'BOOLEAN',
  "enabled"     BOOLEAN NOT NULL DEFAULT false,
  "percentage"  INTEGER,
  "allowlist"   TEXT[] NOT NULL DEFAULT '{}',
  "metadata"    JSONB,
  "createdAt"   TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt"   TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX "FeatureFlag_key_idx" ON "FeatureFlag"("key");

-- ── Seed initial feature flags ──────────────────────────────────────────────

INSERT INTO "FeatureFlag" ("id", "key", "name", "description", "type", "enabled", "percentage")
VALUES
  (gen_random_uuid()::text, 'beta_access',       'Beta Access',           'Controls who can access the beta', 'BOOLEAN',    true,  NULL),
  (gen_random_uuid()::text, 'viral_predictor',   'Viral Predictor',       'AI viral score prediction',        'BOOLEAN',    true,  NULL),
  (gen_random_uuid()::text, 'content_workflow',  'Content Workflow',      'Approval workflow system',         'BOOLEAN',    true,  NULL),
  (gen_random_uuid()::text, 'analytics_v2',      'Analytics V2',          'New analytics dashboard',          'PERCENTAGE', false, 20),
  (gen_random_uuid()::text, 'x_auto_publish',    'X Auto Publish',        'Auto-publish scheduled posts',     'BOOLEAN',    false, NULL),
  (gen_random_uuid()::text, 'enterprise_sso',    'Enterprise SSO',        'SSO / SAML for enterprise',        'ALLOWLIST',  false, NULL);
