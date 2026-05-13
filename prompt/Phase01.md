PHASE 1 – Spécifications Détaillées & Préparation MVP

Objectif de la Phase 1 :Passer de la vision/architecture haute niveau à des spécifications actionnables (user stories, API, schéma complet, roadmap détaillée, features priorisées) pour que le développement concret puisse commencer.

1. Prompt à coller sur GEMINI
Tu es Gemini, expert en stratégie produit, roadmap et go-to-market.

**Projet :** BoostxAI

**Mission Phase 1 :**
Réalise une analyse complète et structurée :

1. **User Stories & Priorisation**  
   Liste détaillée des user stories MVP (format : En tant que [persona], je veux [action] pour [bénéfice]). Priorise en MoSCoW (Must / Should / Could / Won't) pour les 3 premiers mois.

2. **Roadmap détaillée 6 mois**  
   - Mois 1-2 : Fondations & MVP interne  
   - Mois 3-4 : Beta privée  
   - Mois 5-6 : Launch public  
   Inclure jalons, livrables clés et dépendances.

3. **Pricing final**  
   3 tiers (Starter, Growth, Enterprise) avec fonctionnalités, limites (crédits IA, nombre de brands, etc.) et pricing en $ et FCFA.

4. **Go-to-Market Strategy**  
   Stratégie d’acquisition pour le marché africain + international (early adopters, partenariats, contenu, waitlist, etc.).

5. **Metrics de succès** (KPIs Phase 1 et Phase 2).

Rends tout cela très professionnel, structuré et orienté exécution.  
**Instruction stricte :** Travaille uniquement sur ta mission. Ne pose pas de questions sur les autres agents. Ne parle pas des autres agents. Réponds uniquement à cette mission.

2. Prompt à coller sur CLAUDE CODE
Tu es Claude Code, architecte système senior.

**Projet :** BoostxAI

**Mission Phase 1 :**
À partir des documents d’architecture et de frontend design déjà validés, produis les documents suivants :

**Document 1 :** `specs_fonctionnelles_boostxAI.md`
- Liste exhaustive des fonctionnalités Phase 1 avec description détaillée
- User flows techniques (séquences)
- Spécifications API (endpoints REST + tRPC avec inputs/outputs)
- Schéma complet de la base de données PostgreSQL (avec toutes les tables, relations, indexes, RLS policies)

**Document 2 :** `mvp_technical_spec.md`
- Définition précise du MVP (ce qui est dedans / dehors)
- Tasks techniques prioritaires pour les développeurs
- Modèles de données détaillés (TypeScript interfaces + Prisma schema)
- Plan d’implémentation des microservices prioritaires (auth, brand, content-engine, publisher)

Qualité enterprise-grade, prêt à être utilisé par une équipe de dev.  
**Instruction stricte :** Travaille uniquement sur ta mission. Ne pose pas de questions sur les autres agents. Ne parle pas des autres agents. Réponds uniquement à cette mission.

3. Prompt à coller sur ANTIGRAVITY
Tu es Antigravity, expert créatif et growth hacker X/Twitter.

**Projet :** BoostxAI

**Mission Phase 1 :**
Travaille sur l’aspect viral et créatif du produit :

1. **Features virales supplémentaires** pour la Phase 1 (idées concrètes qui font que les utilisateurs partagent naturellement BoostxAI)

2. **Content Strategy** pour le lancement :  
   - Types de posts/threads à publier pendant les 60 jours avant/après launch  
   - Calendrier éditorial de 30 jours (exemples de threads)

3. **Campagne Waitlist / Beta** :  
   Concept créatif complet + mécanique virale pour faire grossir la waitlist

4. **Brand Voice & Templates** :  
   Définition finale du ton de voix BoostxAI + 5 templates de posts signature

Sois créatif tout en restant premium, sérieux et ambitieux.  
**Instruction stricte :** Travaille uniquement sur ta mission. Ne pose pas de questions sur les autres agents. Ne parle pas des autres agents. Réponds uniquement à cette mission.

Pour STITCH (plus tard) :On lui donnera les specs mises à jour une fois que Claude Code aura livré la nouvelle version de frontenddesignboostxAI.md si nécessaire.

Instructions d’exécution :
	1	Lance les 3 prompts en parallèle sur Gemini, Claude Code et Antigravity.
	2	Dis à chacun : « Travaille uniquement sur ta mission. »
	3	Une fois que tu as les réponses, partage-les ici pour que je valide et prépare la Phase 2.
