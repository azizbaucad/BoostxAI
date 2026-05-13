# BoostxAI — Spécifications Fonctionnelles Phase 1 — v1.0

> **Classification :** Confidentiel — Phase 1 — Document Produit & Technique  
> **Version :** 1.0.0  
> **Date :** 2026-05-10  
> **Statut :** Prêt pour développement  
> **Références :** architecture_technique_boostxAI.md · DESIGN.md

---

## Table des Matières

1. [Périmètre Phase 1](#1-périmètre-phase-1)
2. [Fonctionnalités Détaillées](#2-fonctionnalités-détaillées)
3. [User Flows Techniques](#3-user-flows-techniques)
4. [Spécifications API](#4-spécifications-api)
5. [Schéma Base de Données PostgreSQL Complet](#5-schéma-base-de-données-postgresql-complet)
6. [Règles Métier & Contraintes](#6-règles-métier--contraintes)

---

## 1. Périmètre Phase 1

### 1.1 Objectif

Livrer un produit **beta privée** fonctionnel pour 10 clients pilotes en 3 mois. Le produit permet à une marque de : connecter son compte X, générer du contenu IA optimisé, le scorer, le programmer, le publier et en analyser les performances.

### 1.2 Modules inclus Phase 1

| # | Module | Priorité | Complexité |
|---|--------|----------|------------|
| 1 | Authentification & Organisation multi-tenant | P0 | Moyenne |
| 2 | Gestion des marques (Brand Service) | P0 | Faible |
| 3 | Connexion compte X (OAuth 2.0) | P0 | Moyenne |
| 4 | Génération de contenu IA (Content Engine v1) | P0 | Haute |
| 5 | Viral Predictor (scoring temps réel) | P0 | Haute |
| 6 | Éditeur de contenu + approbation | P0 | Moyenne |
| 7 | Calendrier éditorial & Scheduling | P1 | Moyenne |
| 8 | Publisher Service (publication X) | P0 | Haute |
| 9 | Brand Safety Engine v1 | P1 | Haute |
| 10 | Dashboard Analytics basique | P1 | Moyenne |
| 11 | Notifications (email + in-app) | P1 | Faible |
| 12 | Onboarding + Brand Analysis IA | P1 | Moyenne |

### 1.3 Hors périmètre Phase 1

- Billing Stripe (maquetté mais non connecté — Phase 1.5)
- LinkedIn / Instagram / TikTok intégrations
- Mode Scale-up multi-comptes avancé (max 3 brands/org en Phase 1)
- ClickHouse analytics (PostgreSQL suffisant pour beta)
- Rapports automatiques hebdomadaires (Phase 2)
- API publique pour tiers
- Mobile app native

---

## 2. Fonctionnalités Détaillées

### F-01 : Authentification & Gestion des Organisations

**Description :** Système d'authentification multi-tenant. Chaque organisation regroupe une ou plusieurs marques, et une ou plusieurs équipes.

**Sous-fonctionnalités :**

| ID | Fonctionnalité | Description |
|----|---------------|-------------|
| F-01-A | Inscription email/password | Création de compte avec vérification email |
| F-01-B | SSO Google | OAuth 2.0 Google, auto-link si même email |
| F-01-C | SSO X (Twitter) | OAuth 2.0 X, récupère profil + token API |
| F-01-D | Magic Link | Email sans mot de passe (Clerk) |
| F-01-E | MFA (2FA) | TOTP (Google Authenticator compatible) |
| F-01-F | Création organisation | Nom, slug unique, secteur, taille |
| F-01-G | Invitations membres | Invitation par email, rôle assigné à l'invitation |
| F-01-H | Gestion des rôles | OWNER, BRAND_ADMIN, CONTENT_MANAGER, ANALYST, VIEWER |
| F-01-I | Sessions | JWT 30 jours, refresh automatique, révocation |

**Règles d'autorisation RBAC :**

```
ACTION                      OWNER  BRAND_ADMIN  CONTENT_MANAGER  ANALYST  VIEWER
─────────────────────────────────────────────────────────────────────────────────
Créer une marque              ✓       —              —               —        —
Modifier les paramètres org   ✓       —              —               —        —
Inviter un membre             ✓       ✓              —               —        —
Gérer les rôles               ✓       —              —               —        —
Créer du contenu              ✓       ✓              ✓               —        —
Éditer du contenu             ✓       ✓              ✓ (own)         —        —
Approuver du contenu          ✓       ✓              —               —        —
Publier du contenu            ✓       ✓              —               —        —
Programmer du contenu         ✓       ✓              ✓               —        —
Supprimer du contenu          ✓       ✓              —               —        —
Voir les analytics            ✓       ✓              ✓               ✓        ✓
Configurer Brand Safety       ✓       ✓              —               —        —
Gérer les clés API X          ✓       ✓              —               —        —
```

---

### F-02 : Gestion des Marques (Brand Service)

**Description :** Une marque représente un compte X géré. Elle possède un profil de voix (Brand Voice) généré par l'IA et mis à jour en continu.

**Sous-fonctionnalités :**

| ID | Fonctionnalité | Description |
|----|---------------|-------------|
| F-02-A | Créer une marque | Nom, secteur, langue, description optionnelle |
| F-02-B | Connecter compte X | OAuth PKCE, stockage token chiffré AES-256 |
| F-02-C | Déconnecter compte X | Révocation token + nettoyage |
| F-02-D | Brand Voice IA | Génération automatique depuis historique X |
| F-02-E | Édition Brand Voice | Interface de personnalisation manuelle |
| F-02-F | Brand Safety Config | Mots interdits, sujets à éviter, hashtags blacklist |
| F-02-G | Archiver une marque | Soft delete, données conservées |
| F-02-H | Limites par plan | Starter: 1 brand, Growth: 3 brands, Enterprise: illimité |

**Brand Voice Profile (structure JSON) :**

```json
{
  "tone": "professional",
  "formality_level": 6,
  "values": ["innovation", "confiance", "accessibilité"],
  "avoid_topics": ["politique", "concurrents"],
  "signature_keywords": ["Djamo", "fintech", "Sénégal"],
  "forbidden_words": [],
  "blacklisted_hashtags": [],
  "preferred_emojis": ["🇸🇳", "💳", "🚀"],
  "language": "fr",
  "secondary_language": "en",
  "generated_at": "2026-05-10T00:00:00Z",
  "generated_from_posts_count": 100,
  "confidence_score": 87
}
```

---

### F-03 : Génération de Contenu IA (Content Engine v1)

**Description :** Le cœur du produit. Génère des posts, threads, et carrousels optimisés en streaming via Claude 4 Opus.

**Sous-fonctionnalités :**

| ID | Fonctionnalité | Description |
|----|---------------|-------------|
| F-03-A | Génération de post simple | 1-3 paragraphes, max 280 chars X |
| F-03-B | Génération de thread | 3-15 tweets numérotés |
| F-03-C | Génération de carrousel | 5-10 slides (texte + structure) |
| F-03-D | Génération de réponse | En contexte d'un tweet existant |
| F-03-E | Multi-variantes | Génération de 3 versions simultanées |
| F-03-F | Streaming SSE | Affichage caractère par caractère en temps réel |
| F-03-G | Injection Brand Voice | Context du profil marque dans le prompt |
| F-03-H | Context tendances | Injection des top 10 trends pertinentes |
| F-03-I | Prompt libre | Champ optionnel pour guider la génération |
| F-03-J | Suggestions hashtags | 3-8 hashtags pertinents + populaires |
| F-03-K | Suggestions visuelles | Description de l'image/vidéo recommandée |
| F-03-L | Timing recommandé | Heure optimale de publication |
| F-03-M | Crédits IA | Compteur de crédits par plan (tokens consommés) |

**Types de contenu et paramètres :**

```
POST :
  - Longueur cible : 150-280 chars
  - Ton : Professional / Bold / Casual / Educational
  - Intention : Notoriété / Engagement / Conversion / Éducatif
  - Hashtags : 2-4

THREAD :
  - Nombre de tweets : 3-15 (défaut: 5)
  - Structure : Hook + Corps (N) + CTA
  - Numérotation : 1/ 2/ 3/ ou automatique
  - Continuité narrative obligatoire

CAROUSEL :
  - Slides : 5-10
  - Format sortie : JSON structuré {title, body, visual_hint}
  - Compatible Canva / Figma / Adobe

REPLY :
  - Input : URL ou texte du tweet parent
  - Contexte : analyse sentiment du parent
  - Ton : Adapté à l'interlocuteur
```

---

### F-04 : Viral Predictor (Scoring Temps Réel)

**Description :** Score 0-100 calculé en < 800ms sur tout contenu, avec décomposition des facteurs et suggestions actionnables.

**Sous-fonctionnalités :**

| ID | Fonctionnalité | Description |
|----|---------------|-------------|
| F-04-A | Score temps réel | Recalcul à chaque modification (debounce 800ms) |
| F-04-B | Grade lettre | S (90-100) A (75-89) B (60-74) C (45-59) D (30-44) F (0-29) |
| F-04-C | Décomposition 9 facteurs | Score détaillé par facteur avec explication |
| F-04-D | Top 3 suggestions | Améliorations concrètes + gain estimé en points |
| F-04-E | Timing optimal | Meilleure heure de publication selon audience |
| F-04-F | Reach estimé | Fourchette d'impressions prédites |
| F-04-G | Comparaison variantes | Classement des 3 variantes générées |
| F-04-H | Historique de score | Score au moment de la publication (archivé) |

**Formule de scoring (voir architecture pour détails) :**

```typescript
interface ViralScoreResult {
  score: number;          // 0-100
  grade: 'S' | 'A' | 'A-' | 'B+' | 'B' | 'B-' | 'C+' | 'C' | 'D' | 'F';
  breakdown: {
    emotional_trigger:    { score: number; weight: 0.22; explanation: string };
    hook_quality:         { score: number; weight: 0.18; explanation: string };
    trend_alignment:      { score: number; weight: 0.15; explanation: string };
    brand_voice:          { score: number; weight: 0.12; explanation: string };
    optimal_length:       { score: number; weight: 0.10; explanation: string };
    media_relevance:      { score: number; weight: 0.08; explanation: string };
    hashtag_reach:        { score: number; weight: 0.07; explanation: string };
    timing:               { score: number; weight: 0.05; explanation: string };
    audience_fit:         { score: number; weight: 0.03; explanation: string };
  };
  improvements: Array<{
    factor: string;
    suggestion: string;
    estimated_gain: number;  // points
  }>;
  optimal_publish_time: string;   // ISO 8601
  estimated_reach: { min: number; max: number };
}
```

---

### F-05 : Éditeur de Contenu & Workflow d'Approbation

**Description :** Interface de création/édition avec gestion des états du contenu et circuit d'approbation configurable.

**États du contenu (State Machine) :**

```
                    ┌─────────────┐
                    │    DRAFT    │ ← Créé, non soumis
                    └──────┬──────┘
                           │ submit()
                    ┌──────▼──────┐
                    │   REVIEW    │ ← En attente d'approbation
                    └──┬──────┬───┘
             approve() │      │ reject()
              ┌────────▼─┐  ┌─▼──────────┐
              │ APPROVED │  │  REJECTED   │
              └────┬─────┘  └────────────┘
                   │ schedule() | publish_now()
          ┌────────▼──────┐
          │   SCHEDULED   │ ← Attente heure publication
          └───────┬───────┘
                  │ [at scheduled_at]
         ┌────────▼───────┐       ┌──────────┐
         │   PUBLISHED    │  ERR  │  FAILED  │
         └────────────────┘ ←──── └──────────┘
```

**Workflow d'approbation :**
- Par défaut : pas d'approbation requise (OWNER / BRAND_ADMIN publient directement)
- Activable par brand : tous les CONTENT_MANAGER doivent passer par REVIEW
- Notification email + in-app au BRAND_ADMIN quand contenu soumis
- Commentaires sur le contenu (fil de discussion interne)
- Demande de modification : retour en DRAFT avec commentaire

**Sous-fonctionnalités éditeur :**

| ID | Fonctionnalité | Description |
|----|---------------|-------------|
| F-05-A | Rich text editor | Édition texte X (compteur chars, emojis) |
| F-05-B | Prévisualisation X | Rendu simulé du post tel qu'il apparaîtra |
| F-05-C | Sélection variantes | Switcher entre les 3 variantes générées |
| F-05-D | Ajout médias | Upload image (max 4), lien vidéo |
| F-05-E | Gestion hashtags | Tags cliquables, suggestion auto |
| F-05-F | Sauvegarde auto | Draft sauvegardé toutes les 30s |
| F-05-G | Historique versions | 10 dernières versions récupérables |
| F-05-H | Commentaires | Fil de commentaires interne par post |
| F-05-I | Bouton Approve | Action directe BRAND_ADMIN sur la review page |

---

### F-06 : Scheduling (Calendrier Éditorial)

**Description :** Planification des publications avec vue calendrier mensuelle/hebdomadaire.

| ID | Fonctionnalité | Description |
|----|---------------|-------------|
| F-06-A | Programmer un post | Sélection date/heure, minimum +5min dans le futur |
| F-06-B | Vue mois | Calendrier avec posts placés sur les cases |
| F-06-C | Vue semaine | Grille horaire avec posts à l'heure exacte |
| F-06-D | Drag & Drop | Déplacer un post vers un nouveau créneau |
| F-06-E | Slots recommandés | IA suggère les 3 meilleurs créneaux à venir |
| F-06-F | Déprogrammer | Retour en APPROVED sans perte de contenu |
| F-06-G | Détection conflits | Alerte si 2 posts programmés < 1h d'intervalle |
| F-06-H | Timezone par brand | Chaque brand a son fuseau horaire |

---

### F-07 : Publisher Service (Publication X)

**Description :** Service fiable de publication avec retry automatique et gestion des erreurs X API.

| ID | Fonctionnalité | Description |
|----|---------------|-------------|
| F-07-A | Publication post | POST /2/tweets avec texte + médias |
| F-07-B | Publication thread | Chaîne de tweets liés (reply_to_id) |
| F-07-C | Retry automatique | 3 essais avec backoff exponentiel (5s, 30s, 5min) |
| F-07-D | Gestion rate limits | Respect X API rate limits, queue intelligente |
| F-07-E | Confirmation publication | Récupération x_tweet_id après succès |
| F-07-F | Notification succès/échec | Toast + email si échec après 3 essais |
| F-07-G | Statut temps réel | WebSocket push du statut de publication |
| F-07-H | Annulation pre-publish | Cancel possible jusqu'à -30s avant publication |

---

### F-08 : Brand Safety Engine v1

**Description :** Vérification automatique du contenu avant toute publication ou soumission à approbation.

| ID | Fonctionnalité | Description |
|----|---------------|-------------|
| F-08-A | Toxicity scan | Détection hate speech, discrimination (Perspective API) |
| F-08-B | Brand guidelines check | Mots interdits, sujets à éviter configurés |
| F-08-C | Competitive mention guard | Détection mentions de concurrents configurés |
| F-08-D | Claims légaux | Détection de superlatifs non étayés |
| F-08-E | Rapport Safety | JSON détaillé des checks passés/échoués |
| F-08-F | Niveaux de sévérité | APPROVED / WARNING (non-bloquant) / BLOCKED |
| F-08-G | Override manuel | BRAND_ADMIN peut forcer la publication avec log |
| F-08-H | Délai max | Check complété en < 500ms |

**Output Brand Safety :**

```typescript
interface BrandSafetyReport {
  overall_status: 'APPROVED' | 'WARNING' | 'BLOCKED';
  checks: {
    toxicity:          { passed: boolean; score: number; details?: string };
    brand_guidelines:  { passed: boolean; violations: string[] };
    competitive_mentions: { passed: boolean; mentions: string[] };
    legal_claims:      { passed: boolean; flagged_claims: string[] };
  };
  blocked_reason?: string;
  warnings: string[];
  override_allowed: boolean;
  checked_at: string;  // ISO 8601
}
```

---

### F-09 : Dashboard Analytics Basique

**Description :** Métriques de performance des publications directement depuis X API.

| ID | Fonctionnalité | Description |
|----|---------------|-------------|
| F-09-A | Métriques par post | Impressions, reach, likes, reposts, replies, bookmarks |
| F-09-B | Engagement rate | (likes+reposts+replies) / impressions × 100 |
| F-09-C | Fetch automatique | Récupération métriques toutes les 15min (BullMQ) |
| F-09-D | Graphique performance | Ligne temporelle 7j/30j sélectionnable |
| F-09-E | Classement posts | Top posts par engagement rate |
| F-09-F | Métriques account | Followers count, évolution sur la période |
| F-09-G | AI Insights v1 | 3 observations générées par Claude sur la période |
| F-09-H | Période custom | Sélecteur date de début et fin |
| F-09-I | Export CSV | Données brutes téléchargeables |

---

### F-10 : Notifications

**Description :** Système de notifications multi-canal pour les événements clés.

| Événement | Canal | Destinataire |
|-----------|-------|-------------|
| Contenu soumis pour approbation | Email + In-app | BRAND_ADMIN |
| Contenu approuvé | In-app | Auteur |
| Contenu refusé | Email + In-app | Auteur |
| Publication réussie | In-app | Auteur + BRAND_ADMIN |
| Échec de publication (3 essais) | Email + In-app | BRAND_ADMIN + OWNER |
| Tendance détectée (breakout) | In-app | Tous membres actifs |
| Invitation à rejoindre | Email | Invité |
| Rapport hebdomadaire | Email | OWNER + BRAND_ADMIN |

**In-app notifications :**
- Bell icon avec badge count
- Drawer lateral avec liste chronologique
- Mark as read / Mark all read
- Persistence 30 jours
- Temps réel via Supabase Realtime

---

### F-11 : Onboarding & Brand Analysis IA

**Description :** Flux d'onboarding guidé avec analyse automatique du compte X et rapport de maturité digitale.

| ID | Étape | Description |
|----|-------|-------------|
| F-11-A | Inscription | Email ou SSO |
| F-11-B | Profil organisation | Nom, secteur, taille (5 champs max) |
| F-11-C | Connexion X | OAuth X pour la première marque |
| F-11-D | Analyse IA | Fetch 100 derniers tweets + analyse Brand Voice |
| F-11-E | Brand Audit Report | Score visibilité actuel + 3 quick wins |
| F-11-F | Premier post guidé | Onboarding spotlight sur le Content Creator |
| F-11-G | Checklist setup | Indicateur de complétion du profil (0-100%) |

**Brand Audit Report (format) :**

```typescript
interface BrandAuditReport {
  visibility_score: number;       // 0-100
  posting_frequency: string;      // "3.2 posts/semaine en moyenne"
  engagement_rate_avg: number;    // %
  top_content_types: string[];    // ["Thread", "Post avec image"]
  best_posting_times: string[];   // ["08:30", "18:30"]
  brand_voice_detected: string;   // "Professionnel avec touches d'humour"
  quick_wins: Array<{
    title: string;
    description: string;
    impact: 'HIGH' | 'MEDIUM' | 'LOW';
  }>;
  generated_at: string;
}
```

---

## 3. User Flows Techniques

### 3.1 Flow : Inscription → Premier Post Publié

```
ACTEUR        FRONTEND                 API/BFF              SERVICES EXTERNES
─────────────────────────────────────────────────────────────────────────────
User          [Signup Page]
              ──POST /auth/signup──────────────────────▶ Clerk
              ◀── JWT + session ─────────────────────────────────────────────

              [Onboarding Step 1: Org]
              ──tRPC: org.create ──────▶ user-service
                                         ├── INSERT organizations
                                         └── INSERT org_members (OWNER)
              ◀── org created ──────────────────────────────────────────────

              [Onboarding Step 2: Connect X]
              ──GET /auth/x/connect ────────────────────▶ X OAuth
              ◀── redirect to X ─────────────────────────────────────────────
              [User authorizes on X.com]
              ──GET /auth/x/callback?code=───────────────▶ X OAuth
                                         ├── Exchange code for tokens
                                         ├── Encrypt tokens (AES-256)
                                         └── INSERT brands (x_connected)
              ◀── brand created ─────────────────────────────────────────────

              [Onboarding Step 3: IA Analysis]
              ──tRPC: brand.analyze ───▶ content-engine
                                         ├── X API: GET /2/users/:id/tweets (100)
                                         ├── Claude 4 Opus: analyze brand voice
                                         ├── UPDATE brands SET brand_voice=...
                                         └── Generate BrandAuditReport
              ◀── SSE: analysis_progress ──────────────────────────────────
              ◀── BrandAuditReport ─────────────────────────────────────────

              [Dashboard: Onboarding complete]
              ──tRPC: content.generate ─▶ content-engine
                                         ├── Load brand context (Redis)
                                         ├── Fetch trends (trend-service)
                                         ├── Claude 4 Opus: generate (stream)
                                         └── Viral score calculation
              ◀── SSE stream: content chunks ──────────────────────────────
              ◀── SSE: viral_score ─────────────────────────────────────────

              [User edits + approves]
              ──tRPC: content.scheduleOrPublish ─▶ scheduler-service
                                                   └── BullMQ job enqueued

              [At scheduled time — BullMQ worker]
                                         publisher-service
                                         ├── brand-safety-svc: check
                                         ├── X API: POST /2/tweets
                                         ├── UPDATE contents SET status=PUBLISHED
                                         └── Kafka: analytics.raw event
              ◀── Supabase Realtime: status update ────────────────────────
              [User sees: "Post publié ✓"]
```

### 3.2 Flow : Génération de Contenu avec Streaming

```
SÉQUENCE DÉTAILLÉE — CONTENT GENERATION SSE STREAM

1. Frontend déclenche :
   POST /api/trpc/content.generate
   Headers: { Authorization: Bearer <jwt>, X-Org-Id: <orgId> }
   Body: {
     brandId: "clxyz...",
     contentType: "post",
     tone: "professional",
     intent: "engagement",
     prompt: "Notre nouveau produit d'épargne",
     viralOptimize: true,
     variantsCount: 3
   }

2. Content Engine reçoit la requête :
   a. Valide JWT + org membership + brand ownership
   b. Check quota crédits IA (Redis counter)
   c. Load brand profile → Redis (TTL 1h) ou DB fallback
   d. Load top 10 trends → trend-service gRPC call
   e. Build dynamic system prompt (brand voice + trends)
   f. Init SSE stream → client

3. Stream Phase 1 — Variante A (parallel avec B et C) :
   event: variant_start
   data: {"variant": "A", "status": "generating"}

   event: content_chunk
   data: {"variant": "A", "chunk": "Votre argent, vos règles. "}
   [... chunks jusqu'à fin variante A ...]

   event: variant_complete
   data: {"variant": "A", "content": "...", "char_count": 247}

4. Stream Phase 2 — Viral Scoring (après toutes variantes) :
   event: scoring_start
   data: {"status": "analyzing"}

   event: score_result
   data: {
     "variant": "A",
     "score": 82,
     "grade": "A-",
     "breakdown": {...},
     "improvements": [...],
     "optimal_time": "18:30"
   }
   [... scores pour B et C ...]

5. Stream Phase 3 — Enrichissement :
   event: enrichment
   data: {
     "hashtags": ["#Fintech", "#Sénégal", "#Djamo"],
     "visual_suggestion": "Image de carte bancaire stylisée...",
     "estimated_reach": {"min": 28000, "max": 45000}
   }

6. Stream close :
   event: done
   data: {"content_id": "clxyz...", "status": "draft"}

7. Décrémentation crédits :
   Redis DECRBY credits:<orgId> <tokens_used>
```

### 3.3 Flow : Brand Safety Check (Synchrone)

```
SÉQUENCE — BRAND SAFETY CHECK (< 500ms SLA)

1. Publisher Service déclenche avant publication :
   gRPC: BrandSafetyService.Check({
     content: "...",
     brandId: "...",
     checkLevel: "STRICT"
   })

2. brand-safety-svc parallélise 4 checks :

   PARALLEL ──────────────────────────────────────────────────────
   │
   ├── [A] Toxicity Check (Perspective API)
   │       POST https://commentanalyzer.googleapis.com/v1alpha1/comments:analyze
   │       Attributes: TOXICITY, SEVERE_TOXICITY, IDENTITY_ATTACK
   │       → score < 0.15 = PASS
   │
   ├── [B] Brand Guidelines Check (local règles)
   │       Load brand.brand_safety_config (Redis)
   │       Check forbidden_words (regex)
   │       Check avoided_topics (NLP classification)
   │       Check blacklisted_hashtags
   │       → 0 violations = PASS
   │
   ├── [C] Competitive Mention Check
   │       Load org.competitors_list
   │       NER (Named Entity Recognition) sur le contenu
   │       → 0 concurrent nommé = PASS
   │
   └── [D] Legal Claims Check
           Regex patterns : "meilleur", "garanti", "leader", "n°1"
           → 0 match = PASS
   ──────────────────────────────────────────────────────────────

3. Agrégation résultats :
   - Tous PASS → overall: APPROVED
   - Au moins 1 WARNING (toxicity 0.10-0.15) → overall: WARNING
   - Au moins 1 FAIL → overall: BLOCKED

4. Retour au Publisher Service :
   - APPROVED → proceed to publish
   - WARNING → proceed with log (override)
   - BLOCKED → abort + notification BRAND_ADMIN
```

### 3.4 Flow : Analytics Fetch (BullMQ Cron)

```
CRON: toutes les 15 minutes
JOB: analytics-fetch

1. BullMQ worker démarre :
   GET published contents since last fetch (PostgreSQL)
   WHERE status = 'PUBLISHED' AND published_at > NOW() - INTERVAL '7 days'

2. Pour chaque content (batch de 20) :
   X API: GET /2/tweets/:id
   Query params: tweet.fields=public_metrics,non_public_metrics
   Rate limit: 75 req/15min (géré par worker limiter)

3. Upsert métriques :
   INSERT INTO post_metrics (content_id, snapshot_at, impressions, ...)
   ON CONFLICT (content_id, snapshot_at::date)
   DO UPDATE SET impressions = EXCLUDED.impressions, ...

4. Calcul engagement rate :
   engagement_rate = (likes + reposts + replies) / NULLIF(impressions, 0)

5. Kafka event :
   topic: analytics.updated
   key: brand_id
   value: { brand_id, content_id, snapshot_at, metrics: {...} }

6. Supabase Realtime broadcast :
   channel: analytics:brand_id
   event: metrics_updated
   payload: { content_id, metrics }
   → Frontend dashboard se met à jour en temps réel
```

---

## 4. Spécifications API

### 4.1 Architecture API — Vue d'ensemble

```
INTERNE (tRPC) — Frontend ↔ Backend BFF
  Endpoint : /api/trpc/[...procedure]
  Auth : JWT (Clerk) dans Authorization header
  Transport : HTTP/JSON (tRPC v11)

PUBLIC (REST) — Partenaires & Intégrations tierces (Phase 2)
  Endpoint : /api/v1/[resource]
  Auth : API Key dans X-API-Key header
  Format : JSON, OpenAPI 3.1

INTERNE (gRPC) — Service-to-service
  services/brand-safety.proto
  services/content-engine.proto
  Auth : mTLS + service account JWT
```

### 4.2 tRPC Routers — Spécifications Complètes

#### Router : `auth`

```typescript
// auth.router.ts
export const authRouter = createTRPCRouter({

  // Créer ou rejoindre une organisation après signup Clerk
  initializeSession: protectedProcedure
    .input(z.object({
      orgName: z.string().min(2).max(100).optional(),
      inviteToken: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      /* Returns: { org: Organization, isNew: boolean } */
    }),

  // Récupérer la session courante (org + brands accessibles)
  getSession: protectedProcedure
    .query(async ({ ctx }) => {
      /* Returns: { user: User, org: Organization, brands: Brand[], role: Role } */
    }),

  // Inviter un membre
  inviteMember: protectedProcedure
    .input(z.object({
      email: z.string().email(),
      role: z.enum(['BRAND_ADMIN', 'CONTENT_MANAGER', 'ANALYST', 'VIEWER']),
      brandIds: z.array(z.string().cuid()).optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      /* Sends invite email via Resend. Returns: { inviteId: string } */
    }),

  // Accepter une invitation
  acceptInvite: publicProcedure
    .input(z.object({ token: z.string() }))
    .mutation(async ({ ctx, input }) => {
      /* Returns: { orgId: string, role: Role } */
    }),
});
```

#### Router : `brand`

```typescript
// brand.router.ts
export const brandRouter = createTRPCRouter({

  list: protectedProcedure
    .query(async ({ ctx }) => {
      /* Returns: Brand[] (filtered by org + user permissions) */
    }),

  getById: protectedProcedure
    .input(z.object({ brandId: z.string().cuid() }))
    .query(async ({ ctx, input }) => {
      /* Returns: Brand & { xConnected: boolean, voiceReady: boolean } */
    }),

  create: orgOwnerProcedure
    .input(z.object({
      name: z.string().min(2).max(100),
      sector: z.enum([
        'fintech', 'telecom', 'ecommerce', 'healthtech',
        'edtech', 'agritech', 'media', 'logistics', 'other'
      ]),
      language: z.enum(['fr', 'en', 'fr-en']).default('fr'),
      description: z.string().max(500).optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      /* Returns: Brand */
    }),

  update: brandAdminProcedure
    .input(z.object({
      brandId: z.string().cuid(),
      name: z.string().min(2).max(100).optional(),
      brandVoice: BrandVoiceSchema.optional(),
      brandSafetyConfig: BrandSafetyConfigSchema.optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      /* Returns: Brand */
    }),

  connectX: brandAdminProcedure
    .input(z.object({ brandId: z.string().cuid() }))
    .mutation(async ({ ctx, input }) => {
      /* Returns: { oauthUrl: string } — Redirect URL for X OAuth */
    }),

  disconnectX: brandAdminProcedure
    .input(z.object({ brandId: z.string().cuid() }))
    .mutation(async ({ ctx, input }) => {
      /* Revokes X token, clears x_account_id. Returns: void */
    }),

  // Déclenche l'analyse IA du compte X (onboarding)
  analyzeXAccount: brandAdminProcedure
    .input(z.object({ brandId: z.string().cuid() }))
    .mutation(async ({ ctx, input }) => {
      /* Triggers BullMQ job. Returns: { jobId: string } */
      /* Client polls via brand.getAnalysisStatus or SSE */
    }),

  getAnalysisStatus: protectedProcedure
    .input(z.object({ jobId: z.string() }))
    .query(async ({ ctx, input }) => {
      /* Returns: { status: 'pending'|'running'|'done'|'failed', report?: BrandAuditReport } */
    }),

  archive: orgOwnerProcedure
    .input(z.object({ brandId: z.string().cuid() }))
    .mutation(async ({ ctx, input }) => {
      /* Soft delete. Returns: void */
    }),
});
```

#### Router : `content`

```typescript
// content.router.ts
export const contentRouter = createTRPCRouter({

  // Démarrer la génération (retourne jobId pour SSE)
  generate: contentManagerProcedure
    .input(z.object({
      brandId:       z.string().cuid(),
      contentType:   z.enum(['post', 'thread', 'carousel', 'reply']),
      tone:          z.enum(['professional', 'casual', 'bold', 'educational']),
      intent:        z.enum(['awareness', 'engagement', 'conversion', 'educational']),
      prompt:        z.string().min(0).max(500).optional(),
      viralOptimize: z.boolean().default(true),
      variantsCount: z.number().int().min(1).max(3).default(3),
      replyToUrl:    z.string().url().optional(),  // Pour les replies
    }))
    .mutation(async ({ ctx, input }) => {
      /* Returns: { streamUrl: string, contentId: string } */
      /* Client connects to /api/content/stream/:contentId for SSE */
    }),

  // Lire un contenu spécifique
  getById: protectedProcedure
    .input(z.object({ contentId: z.string().cuid() }))
    .query(async ({ ctx, input }) => {
      /* Returns: Content & { viralScore: ViralScoreResult, safetyReport: BrandSafetyReport } */
    }),

  // Lister les contenus d'une brand
  list: protectedProcedure
    .input(z.object({
      brandId:  z.string().cuid(),
      status:   z.enum(['draft', 'review', 'approved', 'scheduled', 'published', 'failed', 'all']).default('all'),
      type:     z.enum(['post', 'thread', 'carousel', 'reply', 'all']).default('all'),
      page:     z.number().int().min(1).default(1),
      pageSize: z.number().int().min(10).max(100).default(20),
    }))
    .query(async ({ ctx, input }) => {
      /* Returns: { items: Content[], total: number, page: number } */
    }),

  // Mettre à jour le texte d'un draft
  update: contentManagerProcedure
    .input(z.object({
      contentId: z.string().cuid(),
      body:      z.string().min(1).max(10000),
      hashtags:  z.array(z.string()).max(10).optional(),
      mediaUrls: z.array(z.string().url()).max(4).optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      /* Returns: Content */
    }),

  // Obtenir le Viral Score d'un texte (temps réel)
  getViralScore: protectedProcedure
    .input(z.object({
      content:  z.string().min(1).max(10000),
      brandId:  z.string().cuid(),
    }))
    .query(async ({ ctx, input }) => {
      /* Returns: ViralScoreResult — computed in < 800ms */
    }),

  // Soumettre pour approbation
  submitForReview: contentManagerProcedure
    .input(z.object({ contentId: z.string().cuid() }))
    .mutation(async ({ ctx, input }) => {
      /* DRAFT → REVIEW. Sends notification. Returns: Content */
    }),

  // Approuver (BRAND_ADMIN seulement)
  approve: brandAdminProcedure
    .input(z.object({
      contentId: z.string().cuid(),
      comment:   z.string().max(500).optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      /* REVIEW → APPROVED. Returns: Content */
    }),

  // Rejeter (BRAND_ADMIN seulement)
  reject: brandAdminProcedure
    .input(z.object({
      contentId: z.string().cuid(),
      reason:    z.string().min(10).max(500),
    }))
    .mutation(async ({ ctx, input }) => {
      /* REVIEW → REJECTED. Sends notification. Returns: Content */
    }),

  // Programmer la publication
  schedule: brandAdminProcedure
    .input(z.object({
      contentId:   z.string().cuid(),
      scheduledAt: z.date().min(new Date(Date.now() + 5 * 60 * 1000)), // +5min minimum
    }))
    .mutation(async ({ ctx, input }) => {
      /* APPROVED → SCHEDULED. Creates BullMQ delayed job. Returns: Content */
    }),

  // Publier maintenant
  publishNow: brandAdminProcedure
    .input(z.object({ contentId: z.string().cuid() }))
    .mutation(async ({ ctx, input }) => {
      /* Triggers immediate publish job. Returns: { jobId: string } */
    }),

  // Déprogrammer
  unschedule: brandAdminProcedure
    .input(z.object({ contentId: z.string().cuid() }))
    .mutation(async ({ ctx, input }) => {
      /* SCHEDULED → APPROVED. Cancels BullMQ job. Returns: Content */
    }),

  // Ajouter un commentaire
  addComment: protectedProcedure
    .input(z.object({
      contentId: z.string().cuid(),
      body:      z.string().min(1).max(1000),
    }))
    .mutation(async ({ ctx, input }) => {
      /* Returns: Comment */
    }),

  // Supprimer (soft delete)
  delete: brandAdminProcedure
    .input(z.object({ contentId: z.string().cuid() }))
    .mutation(async ({ ctx, input }) => {
      /* Soft delete. Returns: void */
    }),
});
```

#### Router : `analytics`

```typescript
// analytics.router.ts
export const analyticsRouter = createTRPCRouter({

  // Overview dashboard
  getOverview: protectedProcedure
    .input(z.object({
      brandId: z.string().cuid(),
      period:  z.enum(['7d', '30d', '90d']).default('30d'),
    }))
    .query(async ({ ctx, input }) => {
      /* Returns: {
           impressions: MetricWithTrend,
           reach: MetricWithTrend,
           engagement_rate: MetricWithTrend,
           followers_gained: MetricWithTrend,
           posts_count: number,
           avg_viral_score: number
         }
      */
    }),

  // Données du graphique principal
  getTimeSeries: protectedProcedure
    .input(z.object({
      brandId: z.string().cuid(),
      metric:  z.enum(['impressions', 'reach', 'engagement_rate', 'followers']),
      period:  z.enum(['7d', '30d', '90d']).default('30d'),
    }))
    .query(async ({ ctx, input }) => {
      /* Returns: Array<{ date: string, value: number }> */
    }),

  // Performance par post
  getContentPerformance: protectedProcedure
    .input(z.object({
      brandId:  z.string().cuid(),
      period:   z.enum(['7d', '30d', '90d']).default('30d'),
      sortBy:   z.enum(['impressions', 'engagement_rate', 'viral_score']).default('engagement_rate'),
      page:     z.number().int().min(1).default(1),
      pageSize: z.number().int().min(5).max(50).default(10),
    }))
    .query(async ({ ctx, input }) => {
      /* Returns: { items: ContentWithMetrics[], total: number } */
    }),

  // AI Insights générés par Claude
  getAIInsights: protectedProcedure
    .input(z.object({
      brandId: z.string().cuid(),
      period:  z.enum(['7d', '30d']).default('7d'),
    }))
    .query(async ({ ctx, input }) => {
      /* Returns: AIInsight[] — cached 6h in Redis */
    }),
});
```

#### Router : `scheduler`

```typescript
// scheduler.router.ts
export const schedulerRouter = createTRPCRouter({

  // Contenu pour une période (vue calendrier)
  getCalendarItems: protectedProcedure
    .input(z.object({
      brandId:   z.string().cuid(),
      startDate: z.date(),
      endDate:   z.date().max(new Date(Date.now() + 90 * 24 * 60 * 60 * 1000)),
    }))
    .query(async ({ ctx, input }) => {
      /* Returns: CalendarItem[] — contents scheduled in range */
    }),

  // Créneaux recommandés par l'IA
  getRecommendedSlots: protectedProcedure
    .input(z.object({
      brandId: z.string().cuid(),
      count:   z.number().int().min(3).max(10).default(5),
    }))
    .query(async ({ ctx, input }) => {
      /* Returns: Array<{ datetime: string, score: number, reason: string }> */
    }),
});
```

### 4.3 REST API Publique (Phase 2 — spec préliminaire)

```
BASE URL : https://api.boostxai.com/v1
AUTH : X-API-Key: bxa_live_...

GET    /brands                          → Liste des marques
GET    /brands/:id                      → Détail marque
GET    /brands/:id/contents             → Contenus d'une marque
POST   /brands/:id/contents             → Créer un contenu
GET    /brands/:id/analytics            → Analytics agrégées
POST   /content/:id/publish             → Publier un contenu
GET    /trends?sector=fintech           → Tendances par secteur
GET    /health                          → Health check
```

### 4.4 Endpoints SSE (Server-Sent Events)

```
GET /api/content/stream/:contentId
Headers: Authorization: Bearer <jwt>

Events émis :
  variant_start    → { variant: 'A'|'B'|'C' }
  content_chunk    → { variant, chunk: string }
  variant_complete → { variant, content: string, charCount: number }
  scoring_start    → {}
  score_result     → ViralScoreResult & { variant }
  safety_result    → BrandSafetyReport
  enrichment       → { hashtags, visualSuggestion, estimatedReach }
  done             → { contentId, status: 'draft' }
  error            → { code, message }

GET /api/publish/stream/:jobId
Events :
  queued           → { position: number }
  safety_check     → { status: 'running' }
  publishing       → {}
  published        → { xPostId, url }
  failed           → { attempt, nextRetry?, finalError? }
```

---

## 5. Schéma Base de Données PostgreSQL Complet

### 5.1 Extensions requises

```sql
CREATE EXTENSION IF NOT EXISTS "pgcrypto";    -- gen_random_uuid(), crypt()
CREATE EXTENSION IF NOT EXISTS "pg_trgm";     -- Full-text search trigrams
CREATE EXTENSION IF NOT EXISTS "btree_gin";   -- GIN indexes sur colonnes simples
CREATE EXTENSION IF NOT EXISTS "pg_stat_statements"; -- Query performance
```

### 5.2 Types Enum

```sql
CREATE TYPE org_plan AS ENUM ('starter', 'growth', 'enterprise');
CREATE TYPE member_role AS ENUM ('OWNER', 'BRAND_ADMIN', 'CONTENT_MANAGER', 'ANALYST', 'VIEWER');
CREATE TYPE content_type AS ENUM ('post', 'thread', 'carousel', 'reply');
CREATE TYPE content_status AS ENUM ('draft', 'review', 'approved', 'scheduled', 'published', 'failed', 'deleted');
CREATE TYPE content_intent AS ENUM ('awareness', 'engagement', 'conversion', 'educational');
CREATE TYPE content_tone AS ENUM ('professional', 'casual', 'bold', 'educational');
CREATE TYPE safety_status AS ENUM ('APPROVED', 'WARNING', 'BLOCKED');
CREATE TYPE notification_type AS ENUM (
  'content_submitted', 'content_approved', 'content_rejected',
  'content_published', 'content_failed', 'trend_detected',
  'invite_received', 'weekly_report'
);
CREATE TYPE invite_status AS ENUM ('pending', 'accepted', 'expired', 'revoked');
CREATE TYPE sector_type AS ENUM (
  'fintech', 'telecom', 'ecommerce', 'healthtech',
  'edtech', 'agritech', 'media', 'logistics', 'other'
);
```

### 5.3 Tables Principales

```sql
-- ══════════════════════════════════════════════════════════
-- TABLE : organizations
-- ══════════════════════════════════════════════════════════
CREATE TABLE organizations (
  id              TEXT PRIMARY KEY DEFAULT concat('org_', gen_random_uuid()::text),
  name            TEXT NOT NULL,
  slug            TEXT NOT NULL,
  plan            org_plan NOT NULL DEFAULT 'starter',
  stripe_customer TEXT,                     -- Stripe customer ID
  settings        JSONB NOT NULL DEFAULT '{}',
  is_active       BOOLEAN NOT NULL DEFAULT TRUE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX idx_orgs_slug ON organizations(slug);
CREATE INDEX idx_orgs_stripe ON organizations(stripe_customer) WHERE stripe_customer IS NOT NULL;


-- ══════════════════════════════════════════════════════════
-- TABLE : org_members
-- ══════════════════════════════════════════════════════════
CREATE TABLE org_members (
  id          TEXT PRIMARY KEY DEFAULT concat('mem_', gen_random_uuid()::text),
  org_id      TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  user_id     TEXT NOT NULL,                -- Clerk user_id
  role        member_role NOT NULL DEFAULT 'VIEWER',
  is_active   BOOLEAN NOT NULL DEFAULT TRUE,
  joined_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX idx_org_members_unique ON org_members(org_id, user_id);
CREATE INDEX idx_org_members_user ON org_members(user_id);
CREATE INDEX idx_org_members_org ON org_members(org_id);


-- ══════════════════════════════════════════════════════════
-- TABLE : invitations
-- ══════════════════════════════════════════════════════════
CREATE TABLE invitations (
  id          TEXT PRIMARY KEY DEFAULT concat('inv_', gen_random_uuid()::text),
  org_id      TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  email       TEXT NOT NULL,
  role        member_role NOT NULL DEFAULT 'VIEWER',
  token       TEXT NOT NULL UNIQUE DEFAULT encode(gen_random_bytes(32), 'hex'),
  status      invite_status NOT NULL DEFAULT 'pending',
  invited_by  TEXT NOT NULL,                -- user_id
  expires_at  TIMESTAMPTZ NOT NULL DEFAULT NOW() + INTERVAL '7 days',
  accepted_at TIMESTAMPTZ,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_invitations_token ON invitations(token);
CREATE INDEX idx_invitations_email ON invitations(email);
CREATE INDEX idx_invitations_org ON invitations(org_id);


-- ══════════════════════════════════════════════════════════
-- TABLE : brands
-- ══════════════════════════════════════════════════════════
CREATE TABLE brands (
  id                  TEXT PRIMARY KEY DEFAULT concat('brd_', gen_random_uuid()::text),
  org_id              TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  name                TEXT NOT NULL,
  sector              sector_type NOT NULL,
  language            TEXT NOT NULL DEFAULT 'fr',
  description         TEXT,

  -- Connexion X (Twitter)
  x_account_id        TEXT,               -- X user ID (numeric)
  x_handle            TEXT,               -- @handle sans le @
  x_display_name      TEXT,
  x_profile_image_url TEXT,
  x_access_token      TEXT,               -- Chiffré AES-256-GCM (voir note)
  x_refresh_token     TEXT,               -- Chiffré AES-256-GCM
  x_token_expires_at  TIMESTAMPTZ,
  x_connected_at      TIMESTAMPTZ,
  x_scopes            TEXT[],             -- ['tweet.read', 'tweet.write', ...]

  -- Brand Intelligence
  brand_voice         JSONB,              -- BrandVoiceProfile JSON
  brand_voice_updated TIMESTAMPTZ,
  brand_safety_config JSONB DEFAULT '{}', -- BrandSafetyConfig JSON

  -- Audit Report
  audit_report        JSONB,              -- BrandAuditReport JSON
  audit_report_at     TIMESTAMPTZ,

  -- État
  is_active           BOOLEAN NOT NULL DEFAULT TRUE,
  onboarding_complete BOOLEAN NOT NULL DEFAULT FALSE,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- NOTE sécurité : x_access_token et x_refresh_token sont chiffrés
-- AES-256-GCM via AWS KMS avant insertion. Jamais déchiffrés en SELECT *,
-- uniquement via la fonction decrypt_brand_token(brand_id) dans le publisher service.

CREATE INDEX idx_brands_org ON brands(org_id);
CREATE INDEX idx_brands_x_account ON brands(x_account_id) WHERE x_account_id IS NOT NULL;
CREATE INDEX idx_brands_active ON brands(org_id, is_active);


-- ══════════════════════════════════════════════════════════
-- TABLE : brand_member_access
-- Contrôle quel membre a accès à quelle brand (scoping)
-- ══════════════════════════════════════════════════════════
CREATE TABLE brand_member_access (
  id        TEXT PRIMARY KEY DEFAULT concat('bma_', gen_random_uuid()::text),
  brand_id  TEXT NOT NULL REFERENCES brands(id) ON DELETE CASCADE,
  member_id TEXT NOT NULL REFERENCES org_members(id) ON DELETE CASCADE,
  granted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX idx_bma_unique ON brand_member_access(brand_id, member_id);
CREATE INDEX idx_bma_member ON brand_member_access(member_id);


-- ══════════════════════════════════════════════════════════
-- TABLE : contents
-- ══════════════════════════════════════════════════════════
CREATE TABLE contents (
  id              TEXT PRIMARY KEY DEFAULT concat('cnt_', gen_random_uuid()::text),
  brand_id        TEXT NOT NULL REFERENCES brands(id) ON DELETE CASCADE,
  org_id          TEXT NOT NULL,           -- Dénormalisé pour RLS performance

  -- Métadonnées génération
  content_type    content_type NOT NULL,
  tone            content_tone,
  intent          content_intent,
  generation_prompt TEXT,                  -- Prompt libre de l'utilisateur

  -- Contenu
  body            TEXT NOT NULL,           -- Corps principal
  variants        JSONB,                   -- Array<{id, body, viralScore}>
  selected_variant TEXT DEFAULT 'A',       -- A, B, C
  hashtags        TEXT[] DEFAULT '{}',
  media_urls      TEXT[] DEFAULT '{}',

  -- Scoring
  viral_score     SMALLINT CHECK (viral_score BETWEEN 0 AND 100),
  viral_breakdown JSONB,                   -- ViralScoreResult complet
  viral_scored_at TIMESTAMPTZ,

  -- Brand Safety
  safety_status   safety_status DEFAULT 'APPROVED',
  safety_report   JSONB,                   -- BrandSafetyReport complet
  safety_override BOOLEAN DEFAULT FALSE,   -- Si override manuel par BRAND_ADMIN

  -- Enrichissement IA
  visual_suggestion TEXT,
  estimated_reach_min INTEGER,
  estimated_reach_max INTEGER,
  optimal_publish_time TEXT,               -- "18:30" (heure locale brand)

  -- Workflow
  status          content_status NOT NULL DEFAULT 'draft',
  scheduled_at    TIMESTAMPTZ,
  published_at    TIMESTAMPTZ,
  x_post_id       TEXT,                    -- ID tweet X après publication
  x_thread_ids    TEXT[],                  -- IDs si thread

  -- Attribution
  created_by      TEXT NOT NULL,           -- user_id
  updated_by      TEXT,
  approved_by     TEXT,
  approved_at     TIMESTAMPTZ,
  rejected_by     TEXT,
  rejected_at     TIMESTAMPTZ,
  reject_reason   TEXT,

  -- Versioning
  version         INTEGER NOT NULL DEFAULT 1,

  -- Timestamps
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at      TIMESTAMPTZ
);

CREATE INDEX idx_contents_brand ON contents(brand_id, status, created_at DESC);
CREATE INDEX idx_contents_org ON contents(org_id);
CREATE INDEX idx_contents_scheduled ON contents(scheduled_at) WHERE status = 'scheduled';
CREATE INDEX idx_contents_created_by ON contents(created_by);
CREATE INDEX idx_contents_status ON contents(status) WHERE deleted_at IS NULL;
-- Full-text search sur le corps du contenu
CREATE INDEX idx_contents_body_fts ON contents USING gin(to_tsvector('french', body));


-- ══════════════════════════════════════════════════════════
-- TABLE : content_versions (historique)
-- ══════════════════════════════════════════════════════════
CREATE TABLE content_versions (
  id          TEXT PRIMARY KEY DEFAULT concat('cv_', gen_random_uuid()::text),
  content_id  TEXT NOT NULL REFERENCES contents(id) ON DELETE CASCADE,
  version     INTEGER NOT NULL,
  body        TEXT NOT NULL,
  hashtags    TEXT[],
  changed_by  TEXT NOT NULL,
  changed_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_content_versions_content ON content_versions(content_id, version DESC);


-- ══════════════════════════════════════════════════════════
-- TABLE : content_comments
-- ══════════════════════════════════════════════════════════
CREATE TABLE content_comments (
  id          TEXT PRIMARY KEY DEFAULT concat('cmt_', gen_random_uuid()::text),
  content_id  TEXT NOT NULL REFERENCES contents(id) ON DELETE CASCADE,
  author_id   TEXT NOT NULL,               -- user_id
  body        TEXT NOT NULL,
  is_internal BOOLEAN NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at  TIMESTAMPTZ
);

CREATE INDEX idx_comments_content ON content_comments(content_id, created_at);


-- ══════════════════════════════════════════════════════════
-- TABLE : post_metrics (snapshots X API)
-- ══════════════════════════════════════════════════════════
CREATE TABLE post_metrics (
  id              TEXT PRIMARY KEY DEFAULT concat('pm_', gen_random_uuid()::text),
  content_id      TEXT NOT NULL REFERENCES contents(id) ON DELETE CASCADE,
  brand_id        TEXT NOT NULL,           -- Dénormalisé pour queries analytics

  -- Métriques X
  impressions     BIGINT NOT NULL DEFAULT 0,
  reach           BIGINT NOT NULL DEFAULT 0,
  likes           INTEGER NOT NULL DEFAULT 0,
  reposts         INTEGER NOT NULL DEFAULT 0,
  replies_count   INTEGER NOT NULL DEFAULT 0,
  bookmarks       INTEGER NOT NULL DEFAULT 0,
  link_clicks     INTEGER NOT NULL DEFAULT 0,
  profile_clicks  INTEGER NOT NULL DEFAULT 0,
  video_views     INTEGER NOT NULL DEFAULT 0,

  -- Calculés
  engagement_rate DECIMAL(7, 4),          -- 0.0000 à 100.0000
  total_engagements INTEGER GENERATED ALWAYS AS (
    likes + reposts + replies_count + bookmarks
  ) STORED,

  -- Timing
  snapshot_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Contrainte unicité : 1 snapshot par post par heure
CREATE UNIQUE INDEX idx_metrics_snapshot ON post_metrics(
  content_id,
  date_trunc('hour', snapshot_at)
);
CREATE INDEX idx_metrics_brand_date ON post_metrics(brand_id, snapshot_at DESC);
CREATE INDEX idx_metrics_content ON post_metrics(content_id, snapshot_at DESC);


-- ══════════════════════════════════════════════════════════
-- TABLE : brand_daily_metrics (agrégat quotidien)
-- Calculé par cron job, optimise les queries dashboard
-- ══════════════════════════════════════════════════════════
CREATE TABLE brand_daily_metrics (
  id                    TEXT PRIMARY KEY DEFAULT concat('bdm_', gen_random_uuid()::text),
  brand_id              TEXT NOT NULL REFERENCES brands(id) ON DELETE CASCADE,
  metric_date           DATE NOT NULL,

  -- Métriques agrégées
  total_impressions     BIGINT NOT NULL DEFAULT 0,
  total_reach           BIGINT NOT NULL DEFAULT 0,
  total_likes           INTEGER NOT NULL DEFAULT 0,
  total_reposts         INTEGER NOT NULL DEFAULT 0,
  total_replies         INTEGER NOT NULL DEFAULT 0,
  avg_engagement_rate   DECIMAL(7, 4),
  posts_published       INTEGER NOT NULL DEFAULT 0,
  avg_viral_score       DECIMAL(5, 2),

  -- Followers (snapshot fin de journée)
  followers_count       INTEGER,
  followers_gained      INTEGER,

  computed_at           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX idx_daily_metrics ON brand_daily_metrics(brand_id, metric_date);
CREATE INDEX idx_daily_metrics_date ON brand_daily_metrics(metric_date DESC);


-- ══════════════════════════════════════════════════════════
-- TABLE : trends_cache (cache des tendances X)
-- ══════════════════════════════════════════════════════════
CREATE TABLE trends_cache (
  id          TEXT PRIMARY KEY DEFAULT concat('trnd_', gen_random_uuid()::text),
  keyword     TEXT NOT NULL,
  sector      sector_type,
  volume      INTEGER,
  momentum    TEXT CHECK (momentum IN ('rising', 'stable', 'declining')),
  relevance   DECIMAL(5, 4),              -- Score pertinence par secteur (0-1)
  context     TEXT,                        -- Explication du contexte
  source      TEXT DEFAULT 'x',           -- 'x' | 'perplexity'
  fetched_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at  TIMESTAMPTZ NOT NULL DEFAULT NOW() + INTERVAL '15 minutes'
);

CREATE INDEX idx_trends_sector ON trends_cache(sector, relevance DESC) WHERE expires_at > NOW();
CREATE INDEX idx_trends_keyword ON trends_cache USING gin(to_tsvector('french', keyword));


-- ══════════════════════════════════════════════════════════
-- TABLE : notifications
-- ══════════════════════════════════════════════════════════
CREATE TABLE notifications (
  id            TEXT PRIMARY KEY DEFAULT concat('notif_', gen_random_uuid()::text),
  org_id        TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  recipient_id  TEXT NOT NULL,             -- user_id (Clerk)
  type          notification_type NOT NULL,
  title         TEXT NOT NULL,
  body          TEXT NOT NULL,
  metadata      JSONB DEFAULT '{}',        -- { contentId, brandId, etc. }
  is_read       BOOLEAN NOT NULL DEFAULT FALSE,
  read_at       TIMESTAMPTZ,
  action_url    TEXT,                      -- Lien CTA
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at    TIMESTAMPTZ DEFAULT NOW() + INTERVAL '30 days'
);

CREATE INDEX idx_notifications_recipient ON notifications(recipient_id, is_read, created_at DESC);
CREATE INDEX idx_notifications_org ON notifications(org_id, created_at DESC);


-- ══════════════════════════════════════════════════════════
-- TABLE : audit_logs (actions sensibles immuables)
-- ══════════════════════════════════════════════════════════
CREATE TABLE audit_logs (
  id          TEXT PRIMARY KEY DEFAULT concat('audit_', gen_random_uuid()::text),
  org_id      TEXT NOT NULL,
  actor_id    TEXT NOT NULL,               -- user_id
  action      TEXT NOT NULL,               -- 'content.approve', 'brand.x.connect', etc.
  resource    TEXT NOT NULL,               -- 'content' | 'brand' | 'org' | etc.
  resource_id TEXT,
  metadata    JSONB DEFAULT '{}',
  ip_address  INET,
  user_agent  TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Immuable : pas de UPDATE ou DELETE sur cette table (géré par policy PostgreSQL)
CREATE INDEX idx_audit_org ON audit_logs(org_id, created_at DESC);
CREATE INDEX idx_audit_actor ON audit_logs(actor_id, created_at DESC);
CREATE INDEX idx_audit_action ON audit_logs(action, created_at DESC);

-- Policy d'immutabilité
CREATE OR REPLACE RULE audit_logs_no_update AS ON UPDATE TO audit_logs DO INSTEAD NOTHING;
CREATE OR REPLACE RULE audit_logs_no_delete AS ON DELETE TO audit_logs DO INSTEAD NOTHING;


-- ══════════════════════════════════════════════════════════
-- TABLE : ai_usage_logs (tracking des tokens IA)
-- ══════════════════════════════════════════════════════════
CREATE TABLE ai_usage_logs (
  id              TEXT PRIMARY KEY DEFAULT concat('aiu_', gen_random_uuid()::text),
  org_id          TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  brand_id        TEXT REFERENCES brands(id),
  user_id         TEXT NOT NULL,
  operation       TEXT NOT NULL,           -- 'content.generate' | 'viral.score' | etc.
  model           TEXT NOT NULL,           -- 'claude-opus-4' | 'gpt-4o' etc.
  input_tokens    INTEGER NOT NULL,
  output_tokens   INTEGER NOT NULL,
  total_tokens    INTEGER GENERATED ALWAYS AS (input_tokens + output_tokens) STORED,
  cost_usd        DECIMAL(10, 6),
  latency_ms      INTEGER,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_ai_usage_org ON ai_usage_logs(org_id, created_at DESC);
CREATE INDEX idx_ai_usage_date ON ai_usage_logs(date_trunc('month', created_at), org_id);
```

### 5.4 Row Level Security (RLS) — Politiques Complètes

```sql
-- ══════════════════════════════════════════════════════════
-- FONCTION HELPER : Récupère l'org courante depuis le JWT
-- ══════════════════════════════════════════════════════════
CREATE OR REPLACE FUNCTION current_org_id()
RETURNS TEXT AS $$
  SELECT current_setting('app.current_org_id', TRUE);
$$ LANGUAGE sql STABLE;

CREATE OR REPLACE FUNCTION current_user_id()
RETURNS TEXT AS $$
  SELECT current_setting('app.current_user_id', TRUE);
$$ LANGUAGE sql STABLE;

CREATE OR REPLACE FUNCTION current_user_role()
RETURNS member_role AS $$
  SELECT role FROM org_members
  WHERE org_id = current_org_id() AND user_id = current_user_id() AND is_active = TRUE;
$$ LANGUAGE sql STABLE SECURITY DEFINER;

CREATE OR REPLACE FUNCTION has_brand_access(p_brand_id TEXT)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM org_members om
    LEFT JOIN brand_member_access bma ON bma.member_id = om.id
    WHERE om.org_id = current_org_id()
      AND om.user_id = current_user_id()
      AND om.is_active = TRUE
      AND (
        om.role IN ('OWNER', 'BRAND_ADMIN')  -- Full access: no brand restriction
        OR bma.brand_id = p_brand_id
      )
  );
$$ LANGUAGE sql STABLE SECURITY DEFINER;


-- ══════════════════════════════════════════════════════════
-- RLS : organizations
-- ══════════════════════════════════════════════════════════
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;

CREATE POLICY org_select ON organizations FOR SELECT
  USING (id = current_org_id());

CREATE POLICY org_update ON organizations FOR UPDATE
  USING (id = current_org_id() AND current_user_role() = 'OWNER');


-- ══════════════════════════════════════════════════════════
-- RLS : brands
-- ══════════════════════════════════════════════════════════
ALTER TABLE brands ENABLE ROW LEVEL SECURITY;

CREATE POLICY brand_select ON brands FOR SELECT
  USING (org_id = current_org_id() AND has_brand_access(id) AND is_active = TRUE);

CREATE POLICY brand_insert ON brands FOR INSERT
  WITH CHECK (org_id = current_org_id() AND current_user_role() = 'OWNER');

CREATE POLICY brand_update ON brands FOR UPDATE
  USING (org_id = current_org_id() AND has_brand_access(id)
         AND current_user_role() IN ('OWNER', 'BRAND_ADMIN'));


-- ══════════════════════════════════════════════════════════
-- RLS : contents
-- ══════════════════════════════════════════════════════════
ALTER TABLE contents ENABLE ROW LEVEL SECURITY;

CREATE POLICY content_select ON contents FOR SELECT
  USING (org_id = current_org_id() AND has_brand_access(brand_id) AND deleted_at IS NULL);

CREATE POLICY content_insert ON contents FOR INSERT
  WITH CHECK (
    org_id = current_org_id()
    AND has_brand_access(brand_id)
    AND current_user_role() IN ('OWNER', 'BRAND_ADMIN', 'CONTENT_MANAGER')
  );

CREATE POLICY content_update ON contents FOR UPDATE
  USING (
    org_id = current_org_id()
    AND has_brand_access(brand_id)
    AND deleted_at IS NULL
    AND (
      -- OWNER / BRAND_ADMIN peuvent tout modifier
      current_user_role() IN ('OWNER', 'BRAND_ADMIN')
      OR
      -- CONTENT_MANAGER ne peut modifier que ses propres drafts
      (current_user_role() = 'CONTENT_MANAGER'
       AND created_by = current_user_id()
       AND status = 'draft')
    )
  );


-- ══════════════════════════════════════════════════════════
-- RLS : post_metrics
-- ══════════════════════════════════════════════════════════
ALTER TABLE post_metrics ENABLE ROW LEVEL SECURITY;

CREATE POLICY metrics_select ON post_metrics FOR SELECT
  USING (has_brand_access(brand_id));

-- Seul le service interne (via superuser) peut insérer des métriques
CREATE POLICY metrics_insert ON post_metrics FOR INSERT
  WITH CHECK (current_setting('app.service_role', TRUE) = 'analytics');


-- ══════════════════════════════════════════════════════════
-- RLS : notifications
-- ══════════════════════════════════════════════════════════
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY notif_select ON notifications FOR SELECT
  USING (org_id = current_org_id() AND recipient_id = current_user_id());

CREATE POLICY notif_update ON notifications FOR UPDATE
  USING (org_id = current_org_id() AND recipient_id = current_user_id());
```

### 5.5 Fonctions & Triggers

```sql
-- ══════════════════════════════════════════════════════════
-- TRIGGER : updated_at automatique
-- ══════════════════════════════════════════════════════════
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER organizations_updated_at BEFORE UPDATE ON organizations
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER brands_updated_at BEFORE UPDATE ON brands
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER contents_updated_at BEFORE UPDATE ON contents
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();


-- ══════════════════════════════════════════════════════════
-- TRIGGER : Versionning automatique du contenu
-- ══════════════════════════════════════════════════════════
CREATE OR REPLACE FUNCTION archive_content_version()
RETURNS TRIGGER AS $$
BEGIN
  IF OLD.body IS DISTINCT FROM NEW.body THEN
    INSERT INTO content_versions (content_id, version, body, hashtags, changed_by)
    VALUES (OLD.id, OLD.version, OLD.body, OLD.hashtags, current_user_id());
    NEW.version = OLD.version + 1;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER content_version_archive BEFORE UPDATE ON contents
  FOR EACH ROW WHEN (OLD.status IN ('draft', 'review'))
  EXECUTE FUNCTION archive_content_version();


-- ══════════════════════════════════════════════════════════
-- FONCTION : Calcul métriques quotidiennes (appelée par cron)
-- ══════════════════════════════════════════════════════════
CREATE OR REPLACE FUNCTION compute_daily_metrics(p_date DATE DEFAULT CURRENT_DATE - 1)
RETURNS INTEGER AS $$
DECLARE
  rows_inserted INTEGER;
BEGIN
  INSERT INTO brand_daily_metrics (
    brand_id, metric_date,
    total_impressions, total_reach, total_likes, total_reposts,
    total_replies, avg_engagement_rate, posts_published, avg_viral_score
  )
  SELECT
    c.brand_id,
    p_date,
    COALESCE(SUM(pm.impressions), 0),
    COALESCE(SUM(pm.reach), 0),
    COALESCE(SUM(pm.likes), 0),
    COALESCE(SUM(pm.reposts), 0),
    COALESCE(SUM(pm.replies_count), 0),
    ROUND(AVG(pm.engagement_rate)::NUMERIC, 4),
    COUNT(DISTINCT c.id),
    ROUND(AVG(c.viral_score)::NUMERIC, 2)
  FROM contents c
  LEFT JOIN post_metrics pm ON pm.content_id = c.id
    AND pm.snapshot_at::date = p_date
  WHERE c.published_at::date = p_date
    AND c.status = 'published'
  GROUP BY c.brand_id
  ON CONFLICT (brand_id, metric_date) DO UPDATE SET
    total_impressions   = EXCLUDED.total_impressions,
    total_reach         = EXCLUDED.total_reach,
    avg_engagement_rate = EXCLUDED.avg_engagement_rate,
    computed_at         = NOW();

  GET DIAGNOSTICS rows_inserted = ROW_COUNT;
  RETURN rows_inserted;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

### 5.6 Indexes Complémentaires & Performance

```sql
-- Composite index pour la vue calendrier (très fréquente)
CREATE INDEX idx_contents_calendar ON contents(brand_id, scheduled_at)
  WHERE status IN ('scheduled', 'approved') AND deleted_at IS NULL;

-- Index pour le fetch analytics (cron job)
CREATE INDEX idx_contents_analytics_fetch ON contents(brand_id, published_at)
  WHERE status = 'published' AND x_post_id IS NOT NULL;

-- Index pour la recherche full-text dans le dashboard
CREATE INDEX idx_contents_search ON contents
  USING gin(to_tsvector('french', coalesce(body, '')))
  WHERE deleted_at IS NULL;

-- Index pour les notifications non lues
CREATE INDEX idx_notifs_unread ON notifications(recipient_id, created_at DESC)
  WHERE is_read = FALSE;

-- Index conditionnel pour les invitations actives
CREATE INDEX idx_invitations_active ON invitations(token, expires_at)
  WHERE status = 'pending';
```

---

## 6. Règles Métier & Contraintes

### 6.1 Limites par Plan

```
STARTER (gratuit, 14 jours) :
├── 1 brand max
├── 30 contenus générés/mois
├── 500 crédits IA/mois
├── Pas de workflow d'approbation
├── Analytics : 7 derniers jours
└── 1 membre (solo)

GROWTH ($199/mois) :
├── 3 brands max
├── 300 contenus générés/mois
├── 5 000 crédits IA/mois
├── Workflow d'approbation
├── Analytics : 90 jours
└── 5 membres

ENTERPRISE (sur devis) :
├── Brands : illimité
├── Contenus : illimité
├── Crédits IA : illimité (fair use)
├── Toutes les fonctionnalités
├── Analytics : illimité
├── Membres : illimité
├── Support dédié
└── SLA 99.99%
```

### 6.2 Règles de Publication

1. Un contenu ne peut être publié que si `safety_status = 'APPROVED'` (ou `WARNING` avec `safety_override = TRUE`)
2. `scheduled_at` doit être dans le futur d'au moins 5 minutes
3. Maximum 1 publication par marque par heure (sauf Enterprise)
4. Thread : maximum 15 tweets par thread
5. Post : maximum 280 caractères corps principal (hors thread)
6. Si X API retourne 429 (rate limit) → job replanifié +1h
7. Si X API retourne 401 → tokens révoqués → notification BRAND_ADMIN

### 6.3 Rétention des Données

```
Contenus drafts non modifiés > 90 jours  → Archivage automatique
Contenus deleted                          → Hard delete après 30 jours
Métriques post_metrics                   → Retention 2 ans
Notifications                            → Suppression après 30 jours
Audit logs                               → Retention 7 ans (compliance)
AI usage logs                            → Retention 1 an
```

---

*Document préparé par : Architecture & Product Team BoostxAI*  
*Version suivante : après review développeurs et ajout specs billing (Phase 1.5)*  
*Classification : CONFIDENTIEL — Ne pas distribuer*
