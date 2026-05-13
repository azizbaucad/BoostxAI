# Stratégie de Tests — BoostxAI

Ce document décrit la stratégie d'assurance qualité (QA) et les procédures de tests pour BoostxAI. Notre objectif est d'assurer la stabilité des flux critiques avant chaque mise en production.

## 1. Pyramide des Tests

### 1.1 Tests Unitaires & d'Intégration (Vitest)
**Outil :** `Vitest` + `React Testing Library`
**Dossier :** `__tests__/integration/`
**Objectif :** Tester la logique métier, les services et les composants isolés rapidement sans lancer le navigateur.
- **Scénarios couverts :**
  - Validation du système de crédits (déduction et blocage).
  - Validation de la Brand Safety (filtres d'IA).
  - Webhooks de paiement (simulation Stripe).
- **Exécution :** `npm run test:integration`

### 1.2 Tests End-to-End (Playwright)
**Outil :** `Playwright`
**Dossier :** `tests/e2e/`
**Objectif :** Simuler le parcours d'un utilisateur réel dans le navigateur. Validation complète de l'interface et du routage.
- **Scénarios couverts :**
  - **Onboarding :** Inscription, configuration de la niche et de la voix de marque.
  - **Création de Contenu :** Génération via IA, édition et mock de publication X.
  - **Facturation (Billing) :** Navigation vers les plans et sélection.
  - **Préférences :** Changement de langue (i18n) et de thème (Dark/Light).
- **Exécution :** `npm run test:e2e`

---

## 2. Exécution des Tests

### Lancer tous les tests
Pour une validation complète (recommandé avant chaque merge sur `main`) :
```bash
npm run test:integration
npm run test:e2e
```

### Options Playwright
- Avec interface graphique : `npm run test:e2e:ui`
- Voir le rapport : `npm run test:e2e:report`

## 3. Mocks & Environnement
- Les tests d'intégration simulent les appels à l'API OpenAI et Stripe.
- Les tests E2E mockent l'API Twitter (X) pour éviter les limitations de rate limit en CI/CD, garantissant que les tests soient déterministes.
