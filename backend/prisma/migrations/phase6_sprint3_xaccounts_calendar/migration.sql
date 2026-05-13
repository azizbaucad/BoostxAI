-- Phase 6 Sprint 3: OrgXAccount model for multi-account X pool

CREATE TABLE "OrgXAccount" (
  "id"               TEXT NOT NULL DEFAULT gen_random_uuid(),
  "organizationId"   TEXT NOT NULL,
  "x_account_id"     TEXT NOT NULL,
  "xUsername"        TEXT NOT NULL,
  "xDisplayName"     TEXT,
  "xAvatarUrl"       TEXT,
  "label"            TEXT,
  "isDefault"        BOOLEAN NOT NULL DEFAULT false,
  "access_token_enc" TEXT NOT NULL,
  "refresh_token_enc" TEXT,
  "tokenExpiresAt"   TIMESTAMP(3),
  "scope"            TEXT[] NOT NULL DEFAULT '{}',
  "connectedAt"      TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt"        TIMESTAMP(3) NOT NULL,

  CONSTRAINT "OrgXAccount_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "OrgXAccount_organizationId_x_account_id_key"
  ON "OrgXAccount"("organizationId", "x_account_id");

CREATE INDEX "OrgXAccount_organizationId_idx"
  ON "OrgXAccount"("organizationId");

CREATE INDEX "OrgXAccount_organizationId_isDefault_idx"
  ON "OrgXAccount"("organizationId", "isDefault");

ALTER TABLE "OrgXAccount"
  ADD CONSTRAINT "OrgXAccount_organizationId_fkey"
  FOREIGN KEY ("organizationId")
  REFERENCES "Organization"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;
