# Variables d'environnement (Production) — BoostxAI

Liste des variables à configurer dans GitHub Secrets / Railway / Vercel :

- NEON_DATABASE_URL: Neon Postgres connection string (postgresql://user:pass@host:port/db)
- REDIS_URL or UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN: Upstash Redis (use REDIS_URL where available)
- STRIPE_SECRET_KEY: Stripe secret API key
- STRIPE_PUBLISHABLE_KEY: Stripe publishable key (frontend)
- STRIPE_WEBHOOK_SECRET: Stripe webhook signing secret
- STRIPE_PRICE_STARTER_MONTHLY, STRIPE_PRICE_PRO_MONTHLY, STRIPE_PRICE_ENTERPRISE_MONTHLY: Price IDs for subscription tiers
- SUPABASE_URL: Supabase project URL
- SUPABASE_SERVICE_ROLE_KEY: Service role key for Supabase Realtime/privileged actions
- VERCEL_TOKEN, VERCEL_PROJECT_ID, VERCEL_ORG_ID: Vercel deployment tokens
- RAILWAY_TOKEN: Railway CLI token for backend deploy (set RAILWAY_TOKEN secret)
- NODE_ENV: production
- APP_URL: public URL of the deployed app

Notes:
- Ne pas committer de secrets en clair.
- Ajouter ces valeurs exclusivement via l'interface de secrets GitHub (Settings → Secrets), Railway Env, ou Vercel Project Env.
- Après ajout des secrets, effectuer dans le backend : npx prisma generate && npx prisma migrate deploy
