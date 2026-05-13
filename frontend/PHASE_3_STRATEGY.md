# BoostxAI - Phase 3 Strategy & Roadmap
## Infrastructure, Billing & Beta Readiness

### 1. Roadmap Détaillée (8 Semaines)

| Semaine | Focus | Jalons (Milestones) | Livrables | Dépendances |
| :--- | :--- | :--- | :--- | :--- |
| **S1-S2** | **Infra & Sécurité** | Backend Production-Ready | Audit sécurité, CI/CD finalisé, Monitoring (Sentry/Posthog) | Phase 2 Backend |
| **S3-S4** | **Billing & Crédits** | Système de monétisation fonctionnel | Intégration Stripe/Paystack, Logiciel de gestion des crédits IA | Choix des PSP (Africa/Global) |
| **S5-S6** | **Beta Program Prep** | Expérience utilisateur fluide | Onboarding flow, In-app feedback tools, Documentation | UI/UX Dashboard |
| **S7-S8** | **Beta Testing (V1)** | Soft Launch | 50-100 beta testers actifs, Dashboard analytics Business | Stabilité Infra + Billing |

---

### 2. Beta Program Complet

#### Critères de Sélection
*   **Profils :** Créateurs de contenu (5k+ followers), Responsables Marketing PME, Agences Content/Social Media.
*   **Géographie :** 60% Afrique (Sénégal, Côte d'Ivoire, Cameroun), 30% France/Belgique, 10% Reste du monde.
*   **Technologie :** Utilisateurs actifs d'outils IA (ChatGPT, Midjourney) mais frustrés par le manque de contexte local/viral.

#### Onboarding Flow (The "Golden Path")
1.  **Welcome Email :** Lien d'accès exclusif + Guide de survie BoostxAI.
2.  **Brand Profile :** Setup automatique des valeurs de marque et du ton de voix (Store: `store/brand.ts`).
3.  **First Action :** Génération d'un post avec le "Viral Predictor".
4.  **Aha! Moment :** Score de viralité > 70 avec recommandations exploitables.

#### Mécanique de Feedback & NPS
*   **In-app :** Widget de feedback rapide après chaque prédiction virale.
*   **Hebdomadaire :** Survey de 2 minutes (Typeform/Tally) sur la pertinence des suggestions.
*   **NPS :** Mesuré à J+15 et J+30. Objectif : > 40.
*   **Communauté :** Groupe Discord/WhatsApp "Founding Members" pour les retours en temps réel.

#### Objectifs Quantitatifs
*   **Utilisateurs :** 100 beta-testers sélectionnés sur une waitlist de 500+.
*   **Usage :** 3 prédictions par semaine par utilisateur minimum.
*   **Rétention :** 40% à J+28.

---

### 3. Pricing & Billing Strategy

#### Les 3 Plans
1.  **Starter (Free/Low-cost) :**
    *   Focus : Individuels.
    *   Features : 5 prédictions/mois, 1 profil de marque.
    *   Crédits : 50 crédits/mois.
2.  **Pro (The Sweet Spot) :**
    *   Focus : Créateurs sérieux & PME.
    *   Features : Prédictions illimitées (soft limit), 5 profils de marque, Analytics avancés.
    *   Crédits : 500 crédits/mois.
3.  **Agency (Scale) :**
    *   Focus : Agences & Equipes.
    *   Features : Multi-comptes, API access, Rapports marque blanche.
    *   Crédits : 2000+ crédits/mois.

#### Usage-Based Billing (Crédits IA)
*   **1 Viral Prediction :** 10 crédits.
*   **1 Content Generation (Long form) :** 5 crédits.
*   **Top-up :** Possibilité d'acheter des packs de crédits (ex: 10€ pour 100 crédits) si le quota du plan est dépassé.

---

### 4. Go-to-Market Phase 3 (Beta Acquisition)

#### Stratégie d'Acquisition
*   **Waitlist Gamifiée :** Système de parrainage (inviter 3 amis = accès prioritaire à la beta).
*   **Focus Afrique/Francophonie :** 
    *   Webinaires avec des influenceurs Tech au Sénégal et en Côte d'Ivoire.
    *   Partenariats avec des incubateurs (ex: Orange Fab, MEST Africa).
*   **Communication :**
    *   **LinkedIn/Twitter :** Partage de "Build in Public" avec des scores de viralité réels obtenus par l'outil.
    *   **Newsletter :** Teasing hebdomadaire sur les fonctionnalités "Viral Predictor".

#### Partenariats Tech Mondial
*   Intégration annuaires IA (TheresAnAIForThat, Product Hunt Upcoming).
*   Cold outreach ciblé sur les agences de contenu à forte croissance.

---

### 5. Prochaines Étapes Techniques (Immédiat)
1.  **Audit du `store/brand.ts`** pour supporter les multi-profils du plan Pro.
2.  **Implémentation du middleware de billing** (`app/(dashboard)/billing/`).
3.  **Intégration du système de feedback** dans `components/ui/`.
