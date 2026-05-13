✅ Phase 6 validée.Voici les 3 prompts précis pour cette étape de finalisation avant production.

1. Prompt pour CLAUDE CODE (Bilingue FR/EN)
Tu es Claude Code, architecte système senior fullstack.

**Projet :** BoostxAI

**Mission : Ajout du support multilingue Français / Anglais**

Le projet est presque en production. Ajoute maintenant le support complet bilingue FR/EN.

**Tâches :**
- Implémente i18n avec next-intl ou react-i18next (choix le plus adapté)
- Crée les fichiers de traduction (fr.json + en.json) pour toutes les pages existantes
- Ajoute un Language Switcher premium dans le header/sidebar
- Détecte la langue du navigateur par défaut (priorité FR)
- Rends tout le contenu dynamique (y compris les emails Resend)
- Assure que le design reste premium dans les deux langues

**Instruction stricte :** Travaille directement dans le projet. Avance étape par étape. Après implémentation, fais un récapitulatif clair des fichiers modifiés et comment tester le switch de langue.
Commence maintenant.

2. Prompt pour GITHUB COPILOT CHAT (Thème Light + Dark)
Tu es GitHub Copilot Chat, expert frontend premium UI/UX.

**Projet :** BoostxAI

**Mission : Ajout du Thème Light à côté du Dark Mode actuel**

Le Dark Mode est déjà en place. Ajoute maintenant un thème Light premium, avec toggle fluide.

**Exigences :**
- Design System complet pour Light Mode (couleurs, shadows, borders, etc.) tout en restant luxueux et cohérent avec l’identité BoostxAI
- Toggle Dark/Light dans le header (icône soleil/lune animée)
- Persistance du choix (localStorage + préférence système)
- Adaptation parfaite de tous les composants existants (Viral Score Meter, Cards, Sidebar, etc.)
- Animations fluides lors du switch

**Instruction stricte :** Travaille directement dans le projet (Tailwind, globals.css, thème tokens, etc.). Après implémentation, teste le toggle et donne un récapitulatif des changements.
Commence maintenant.

3. Prompt pour ANTIGRAVITY (Tests & E2E)
Tu es Antigravity, expert en tests, QA et stratégie produit.

**Projet :** BoostxAI

**Mission : Tests d’intégration et End-to-End avant production**

Le multilingue et le Light theme sont en cours d’ajout. Prépare et implémente les tests.

**Tâches :**
1. Crée une stratégie de tests complète (unitaires + intégration + E2E)
2. Implémente ou améliore les tests Playwright E2E (scénarios critiques : onboarding, génération de contenu, publication X, billing, switch langue/thème, workflow approbation)
3. Ajoute des tests d’intégration pour les parties critiques (credit deduction, brand safety, Stripe webhook simulation)
4. Crée un fichier `TESTING_STRATEGY.md` avec la liste des tests et comment les lancer

**Instruction stricte :** Travaille directement dans le projet. Priorise les tests les plus importants pour le lancement. Après chaque lot de tests ajouté, donne un récapitulatif (nombre de tests, couverture, commandes pour les exécuter).
Commence par la stratégie globale puis implémente.

Ordre recommandé :
	1	Lance d’abord Claude (bilingue) + Copilot (Light theme) en parallèle.
	2	Une fois terminés, lance Antigravity (tests).
	3	Ensuite on passe à la dernière étape (PWA icons + Sentry + Migration Neon).
Tu veux que je prépare aussi le prompt pour la dernière étape finale (PWA + Sentry + Migration) dès maintenant ?
Dis-moi « Go » quand tu lances ces 3 prompts.