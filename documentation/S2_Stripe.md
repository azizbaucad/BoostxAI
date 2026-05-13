S2 - Stripe (Billing)

Setup:
- Ajouter STRIPE_SECRET_KEY et STRIPE_WEBHOOK_SECRET dans les secrets de production.
- Configurer un endpoint de webhook dans Stripe: https://<your-backend>/webhooks/stripe
- Pour le webhook, utiliser la signing secret (whsec_...)

Ce qui est implémenté:
- Le module de facturation principal est dans: backend/src/modules/billing
- Endpoint webhook Stripe: POST /webhooks/stripe (contrôlé par modules/billing/stripe-webhook.controller.ts)
- Endpoints de facturation exposés (sous /billing):
  - POST /billing/checkout  (create checkout session)
  - POST /billing/portal    (create customer portal session)
  - GET  /billing/subscription
  - GET  /billing/credits
- Modèles Prisma ajoutés: StripeCustomer, StripeSubscription, CreditBalance, CreditTransaction, Subscription, CreditLedger

Actions post-ajout:
- Installer la dépendance Stripe dans backend: cd backend && npm install
- Générer Prisma client: npx prisma generate
- Créer une migration pour les nouveaux modèles: npx prisma migrate dev --name add-stripe-models (ou npx prisma migrate deploy en prod)
- main.ts est configuré pour raw body (nécessaire pour la vérification des webhooks)
- Déployer et configurer le webhook dans Stripe dashboard en pointant vers: https://<your-backend>/webhooks/stripe

Notes/Remarques:
- La logique de synchronisation (création/maj/cancel) et la distribution de crédits est déjà implémentée dans backend/src/modules/billing/billing.service.ts.
  - invoice.paid -> credits replenished per PLAN_CONFIGS
  - customer.subscription.* events -> subscription records and org plan updated
- STRIPE price IDs doivent être définis dans les variables d'environnement (STRIPE_PRICE_STARTER_MONTHLY, STRIPE_PRICE_PRO_MONTHLY, STRIPE_PRICE_ENTERPRISE_MONTHLY)
- Ne pas committer de secrets. Ajouter STRIPE_SECRET_KEY et STRIPE_WEBHOOK_SECRET via GitHub Secrets / Railway / Vercel.
