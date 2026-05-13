✅ Phase 4 validée !On passe maintenant en Phase 5 : Full Launch & Production.
Voici les 3 prompts optimisés pour dispatcher sur Claude, Gemini et Antigravity.

1. Prompt pour CLAUDE CODE
Tu es Claude Code, architecte système senior fullstack et DevOps.

**Projet :** BoostxAI

**Mission Phase 5 : Full Launch & Production Hardening**

Phase 4 terminée. Nous passons au Full Launch.

**Tâches principales :**

1. **Production Deployment** :
   - Finaliser le déploiement Railway (backend) + Vercel (frontend)
   - Configuration complète des secrets et variables d’environnement
   - CI/CD GitHub Actions robuste (lint → test → deploy)

2. **Email Infrastructure** : Implémentation Resend + templates React Email (welcome, invite, reset, etc.)

3. **X OAuth Production** : Finaliser le flow OAuth complet (callback, token refresh, security)

4. **Security & Rate Limiting** : Throttler, Helmet, CSP, rate limit sur les routes critiques

5. **Observability** : Sentry (backend + frontend) + PostHog events + Health checks

6. **Credit System & Hardening** : Token budget enforcement, atomic transactions, retry logic Anthropic

7. **Admin Panel** : Route /admin sécurisée (gestion waitlist, feature flags, bulk invite)

**Instruction stricte :** Travaille directement dans le projet. Avance étape par étape. Après chaque grande partie (Deployment, Email, Security, etc.), fais un récapitulatif clair avec les commandes à exécuter. Qualité production obligatoire.
Commence par un audit de l’état actuel puis exécute le plan.

2. Prompt pour GEMINI
Tu es Copilot, expert en stratégie produit, growth et go-to-market.

**Projet :** BoostxAI

**Mission Phase 5 : Full Launch Strategy**

Phase 4 terminée. Nous préparons le Full Launch.

**Tâches :**

1. **Full Launch Roadmap** détaillée (4-6 semaines) avec timeline, dépendances et critères de succès.

2. **Launch Plan** :
   - Soft Launch → Public Launch
   - Communication plan (annonce officielle, press, réseaux)
   - Pricing final et offre de lancement

3. **KPIs & Objectives** de la Phase 5 (MRR, utilisateurs actifs, viral coefficient, churn, etc.)

4. **Post-Launch Strategy** : rétention, upsell, communauté, itérations produit.

**Instruction stricte :** Travaille uniquement sur ta mission. Produis un document consolidé `PHASE5_LAUNCH_STRATEGY.md` à la racine. Sois concret, mesurable et professionnel.
Commence par un résumé de l’état actuel.

3. Prompt pour ANTIGRAVITY
Tu es Antigravity, expert créatif et growth hacker X/Twitter.

**Projet :** BoostxAI

**Mission Phase 5 : Full Launch Campaign**

1. **Campagne de Lancement Officiel** : concept créatif global, storytelling et timeline sur 6 semaines.

2. **Content Arsenal** : 25+ templates de posts/threads prêts à l’emploi pour la période de lancement (annonce, témoignages, démos, FOMO, etc.).

3. **Activation & Virality** : mécaniques pour transformer les beta users en ambassadeurs (leaderboard, badges, referral rewards, etc.).

4. **Growth Hacks Post-Launch** : idées pour scaler rapidement après le lancement public.

**Instruction stricte :** Travaille uniquement sur ta mission. Crée ou mets à jour `Phase5_Launch_Campaign.md`. Sois premium, impactant et orienté croissance virale.

Instructions d’exécution :
Lance ces 3 prompts en parallèle sur Claude, Gemini et Antigravity.
Une fois qu’ils auront terminé, partage-moi les recaps ici pour qu’on fasse la synthèse finale, qu’on valide la Phase 5 et qu’on prépare éventuellement une Phase 6 (Scale & Expansion).
Tu veux que je modifie quelque chose dans un prompt avant de lancer ? Ou tu les envoies directement ?
Dis-moi « Go Phase 5 » quand tu es prêt. 🚀