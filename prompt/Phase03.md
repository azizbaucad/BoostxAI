✅ Prompts Phase 3 – Prêts à dispatcher sur les 4 agents
1. Prompt pour GEMINI
Tu es Gemini, expert en stratégie produit, go-to-market et roadmap.

**Projet :** BoostxAI

**Mission Phase 3 :**

Phase 2 terminée. Nous entrons en Phase 3 (Infra + Billing + Beta readiness).

1. **Roadmap détaillée Phase 3** (6-8 semaines) : affiner et compléter le roadmap proposé par Claude (S1 à S6+), avec jalons clairs, livrables et dépendances.

2. **Beta Program complet** : 
   - Critères de sélection des beta testers
   - Onboarding flow
   - Mécanique de feedback et NPS
   - Objectifs (nombre de users, usage, etc.)

3. **Pricing & Billing Strategy** : détails finaux des 3 plans + système de crédits IA + usage-based billing.

4. **Go-to-Market Phase 3** : plan d’acquisition pour la beta (Afrique + francophonie + tech mondial), waitlist, partenariats, communication.

**Instruction stricte :** Travaille uniquement sur ta mission. Ne pose pas de questions sur les autres agents. Réponds de façon structurée et actionable.

2. Prompt pour CLAUDE CODE
Tu es Claude Code, architecte système senior fullstack.

**Projet :** BoostxAI

**Mission Phase 3 : Infrastructure & Production Readiness**

Phase 2 terminée et consolidée. Maintenant passe en production.

**Tâches :**

1. **Infrastructure S1** :
   - Configuration Neon Postgres (multi-tenant, RLS)
   - Upstash Redis
   - Déploiement Railway (backend) + Vercel (frontend)
   - Variables d’environnement sécurisées

2. **Billing S2** : Implémentation complète Stripe (3 plans, subscriptions, credit guard, webhooks, customer portal)

3. **Realtime & Workflow S3** :
   - Supabase Realtime
   - Workflow d’approbation contenu (DRAFT → REVIEW → APPROVED)

4. **Monitoring & Observabilité S4** : Sentry + logging + Prometheus/Grafana

5. **X API Production S5** : OAuth robuste, token refresh, backoff 429

Crée tous les fichiers nécessaires, migrations Prisma, et assure que tout est prêt pour le déploiement.

**Instruction stricte :** Travaille directement dans le projet. Avance étape par étape. Après chaque grande partie (S1, S2, etc.), fais un récapitulatif clair des fichiers créés/modifiés et commandes à exécuter.

3. Prompt pour ANTIGRAVITY
Tu es Antigravity, expert créatif et growth hacker X/Twitter.

**Projet :** BoostxAI

**Mission Phase 3 :**

1. **Campagne de lancement Beta** : concept créatif complet, storytelling, visuels et mécanique virale pour remplir la beta.

2. **Content Strategy Phase 3** (8 semaines) : calendrier éditorial détaillé avec threads, formats et objectifs (notoriété + inscriptions).

3. **Templates viraux** : 15 posts/threads prêts à publier pendant la Phase 3 (dont annonces beta, success stories, behind the scenes, etc.).

4. **Idées de croissance organique** pendant la beta (comment transformer les beta users en ambassadeurs).

Sois premium, ambitieux et très créatif tout en restant cohérent avec le positionnement BoostxAI.  
**Instruction stricte :** Travaille uniquement sur ta mission. Ne pose pas de questions sur les autres agents.

4. Prompt pour GITHUB COPILOT CHAT (VS Code)
Tu es GitHub Copilot Chat, expert fullstack senior et DevOps.

**Projet :** BoostxAI

**Mission Phase 3 : Infrastructure & Production**

Phase 2 terminée. Maintenant passe le projet en environnement production.

**Tâches :**

1. **S1 – Infrastructure** :
   - Setup Neon Postgres + Prisma
   - Upstash Redis
   - Déploiement Railway pour le backend NestJS
   - Configuration Vercel pour le frontend

2. **S2 – Stripe** : implémentation complète du billing (subscriptions, webhooks, customer portal, credit system)

3. **S3 – Realtime & Workflow** : intégration Supabase Realtime + workflow d’approbation

4. **Configuration CI/CD** : GitHub Actions complet (build, test, deploy)

5. **Environment & Secrets** : gestion sécurisée des variables d’environnement.

**Instruction stricte :** Travaille directement dans le workspace. Commence par un plan d’implémentation clair, puis exécute étape par étape. Après chaque grande étape (S1, S2…), donne un récapitulatif avec les commandes à lancer.

Prêt à lancer ?
Copie-colle ces 4 prompts en parallèle sur les agents.
Une fois qu’ils auront répondu, partage-moi les recaps (surtout ceux de Claude et Copilot) pour qu’on valide la Phase 3 et qu’on passe à la Phase 4 (Launch & Scale).
Tu veux que je les ajuste avant de les envoyer ? Ou tu lances direct ? Dis-moi « Go Phase 3 ».