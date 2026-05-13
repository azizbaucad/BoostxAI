# BoostxAI — Frontend Design System & UX Specification — v1.0

> **Classification :** Confidentiel — Phase 0 — Document Design  
> **Version :** 1.0.0  
> **Date :** 2026-05-10  
> **Destinataire :** Équipe Design (Stitch) · Équipe Frontend · Product

---

## Table des Matières

1. [Philosophie Design](#1-philosophie-design)
2. [Design Tokens — Fondations](#2-design-tokens--fondations)
3. [Typographie](#3-typographie)
4. [Système de Couleurs](#4-système-de-couleurs)
5. [Composants UI](#5-composants-ui)
6. [Animations & Motion Design](#6-animations--motion-design)
7. [User Flows Principaux](#7-user-flows-principaux)
8. [Pages & Écrans Détaillés](#8-pages--écrans-détaillés)
9. [Design Responsive & Mobile](#9-design-responsive--mobile)
10. [Accessibilité](#10-accessibilité)
11. [Patterns d'Interaction Avancés](#11-patterns-dinteraction-avancés)

---

## 1. Philosophie Design

### 1.1 Vision Esthétique

BoostxAI incarne le **luxe technologique africain** : une interface qui respire la puissance, la précision et l'ambition. Notre design s'inspire de trois références mondiales tout en créant sa propre identité distinctive :

- **xAI / Grok** : Densité d'information maximale, dark mode immersif, données au premier plan
- **Anthropic Claude** : Élégance minimaliste, typographie soignée, interactions pensées
- **Vercel / Linear** : Vitesse perçue, micro-interactions, developer-grade UI

**Notre différenciation :** Là où xAI est froid et minimaliste, BoostxAI est **chaud, vibrant et africain** — une plateforme qui célèbre l'ambition des marques du continent tout en affichant une sophistication de niveau mondial.

### 1.2 Les 5 Principes UX

```
01. CLARTÉ RADICALE
    Chaque écran a un et un seul objectif primaire.
    Les données complexes sont visualisées, pas listées.

02. PERFORMANCE PERÇUE
    Skeleton screens, optimistic updates, streaming SSE.
    L'interface ne doit jamais sembler attendre.

03. INTELLIGENCE VISIBLE
    L'IA est présente sans être intrusive.
    Le Viral Score pulse. Les suggestions apparaissent en douceur.

04. LUXE DANS LES DÉTAILS
    Chaque border-radius, chaque shadow, chaque transition
    communique premium. Rien n'est hasardeux.

05. CONFIANCE INSTANTANÉE
    Un chef marketing doit se sentir en confiance
    dans les 30 premières secondes. Données fiables,
    chiffres mis en avant, design professionnel absolu.
```

### 1.3 Persona Design Reference

L'interface est designée pour **Aminata, 34 ans**, Directrice Marketing d'une scale-up fintech sénégalaise. Elle jongle entre son laptop MacBook et son iPhone. Elle est habituée aux outils premium (Notion, Linear, Figma). Elle attend de BoostxAI qu'il soit **à la fois beau et terriblement efficace**.

---

## 2. Design Tokens — Fondations

### 2.1 Spacing System

Basé sur une grille de **4px**, avec une série Fibonacci modifiée pour les espacements :

```css
--space-1:  4px    /* micro gaps */
--space-2:  8px    /* tight elements */
--space-3:  12px   /* compact groups */
--space-4:  16px   /* base unit */
--space-5:  20px   /* comfortable */
--space-6:  24px   /* section padding */
--space-8:  32px   /* card padding */
--space-10: 40px   /* major sections */
--space-12: 48px   /* hero spacing */
--space-16: 64px   /* page sections */
--space-20: 80px   /* landing sections */
--space-24: 96px   /* hero heights */
```

### 2.2 Border Radius

```css
--radius-sm:   4px    /* tags, badges */
--radius-md:   8px    /* buttons, inputs */
--radius-lg:   12px   /* cards, modals */
--radius-xl:   16px   /* sidesheets, large cards */
--radius-2xl:  24px   /* hero cards, featured */
--radius-full: 9999px /* pills, avatars */
```

### 2.3 Shadows (Dark Mode Calibrées)

```css
/* Ombres lumineuses sur fond sombre — effet de profondeur subtil */
--shadow-xs:  0 1px 2px rgba(0, 0, 0, 0.4);
--shadow-sm:  0 2px 4px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255,255,255,0.04);
--shadow-md:  0 4px 12px rgba(0, 0, 0, 0.6), 0 0 0 1px rgba(255,255,255,0.06);
--shadow-lg:  0 8px 24px rgba(0, 0, 0, 0.7), 0 0 0 1px rgba(255,255,255,0.08);
--shadow-xl:  0 16px 48px rgba(0, 0, 0, 0.8), 0 0 0 1px rgba(255,255,255,0.08);

/* Glows — pour éléments IA et scores élevés */
--glow-amber: 0 0 20px rgba(245, 158, 11, 0.3), 0 0 60px rgba(245, 158, 11, 0.1);
--glow-blue:  0 0 20px rgba(59, 130, 246, 0.3), 0 0 60px rgba(59, 130, 246, 0.1);
--glow-green: 0 0 20px rgba(34, 197, 94, 0.3), 0 0 60px rgba(34, 197, 94, 0.1);
```

### 2.4 Z-Index Scale

```css
--z-base:       0
--z-raised:     10
--z-dropdown:   100
--z-sticky:     200
--z-overlay:    300
--z-modal:      400
--z-toast:      500
--z-tooltip:    600
--z-spotlight:  700  /* Onboarding spotlight */
```

---

## 3. Typographie

### 3.1 Familles de Polices

```css
/* DISPLAY — Titres héroïques, grandes métriques */
--font-display: 'Satoshi', 'Cabinet Grotesk', system-ui, sans-serif;

/* BODY — Interface générale */
--font-body: 'Inter Variable', 'Inter', system-ui, sans-serif;

/* MONO — Code, IDs, métriques précises */
--font-mono: 'JetBrains Mono', 'Fira Code', monospace;

/* ARABIC / LATIN étendu — Support francophone */
--font-multilang: 'Noto Sans', var(--font-body);
```

**Justification des choix :**
- **Satoshi** : Géométrique, moderne, africain dans son DNA (conçu pour l'ambition). Excellent rendu à toutes les tailles.
- **Inter Variable** : Standard de facto des interfaces premium. Lisibilité maximale.
- **JetBrains Mono** : Crédibilité technique. Pour les IDs, scores, et données brutes.

### 3.2 Scale Typographique

```css
/* DISPLAY */
--text-display-2xl: 72px / 1.05 / -2px  /* Hero headlines landing */
--text-display-xl:  56px / 1.1  / -1.5px /* Section headlines */
--text-display-lg:  48px / 1.1  / -1.5px /* Feature titles */
--text-display-md:  36px / 1.15 / -1px   /* Card titles importantes */

/* HEADINGS */
--text-4xl: 32px / 1.2  / -0.8px
--text-3xl: 28px / 1.25 / -0.6px
--text-2xl: 24px / 1.3  / -0.4px
--text-xl:  20px / 1.35 / -0.2px
--text-lg:  18px / 1.4  / 0px

/* BODY */
--text-base: 15px / 1.6  / 0px   /* Texte principal */
--text-sm:   13px / 1.55 / 0.1px /* Labels, metadata */
--text-xs:   11px / 1.5  / 0.2px /* Badges, micro-labels */

/* METRIC — Grandes données */
--text-metric-xl: 48px / 1.0 / -2px / font: Satoshi 700
--text-metric-lg: 36px / 1.0 / -1.5px / font: Satoshi 700
--text-metric-md: 28px / 1.0 / -1px / font: Satoshi 600
```

### 3.3 Font Weights

```css
--font-regular:   400
--font-medium:    500
--font-semibold:  600
--font-bold:      700
--font-extrabold: 800  /* Métriques clés seulement */
```

---

## 4. Système de Couleurs

### 4.1 Palette Principale — Dark Mode (Primaire)

BoostxAI est **dark mode first**. La palette est construite autour d'un gris profond chaleureux (légèrement bleuté) avec des accents ambrés/dorés qui évoquent la richesse et l'ambition africaine.

```css
/* BACKGROUNDS — Hiérarchie de profondeur */
--color-bg-base:      #080B10  /* Fond absolu — presque noir */
--color-bg-elevated:  #0D1117  /* Cartes, panneaux */
--color-bg-overlay:   #131920  /* Modals, drawers */
--color-bg-subtle:    #1A2130  /* Hover states, sections */
--color-bg-muted:     #1E2A3A  /* Inputs, tags */

/* BORDERS */
--color-border-base:    rgba(255, 255, 255, 0.06)
--color-border-strong:  rgba(255, 255, 255, 0.12)
--color-border-focus:   rgba(245, 158, 11, 0.5)   /* Amber focus ring */

/* BRAND — Amber/Gold (couleur signature BoostxAI) */
--color-brand-50:   #FFFBEB
--color-brand-100:  #FEF3C7
--color-brand-200:  #FDE68A
--color-brand-300:  #FCD34D
--color-brand-400:  #FBBF24
--color-brand-500:  #F59E0B  /* Primary brand color */
--color-brand-600:  #D97706
--color-brand-700:  #B45309
--color-brand-800:  #92400E
--color-brand-900:  #78350F

/* ACCENT — Blue Electric (IA, tech, interactif) */
--color-accent-300: #93C5FD
--color-accent-400: #60A5FA
--color-accent-500: #3B82F6  /* Primary accent */
--color-accent-600: #2563EB
--color-accent-700: #1D4ED8

/* SUCCESS */
--color-success-400: #4ADE80
--color-success-500: #22C55E
--color-success-600: #16A34A

/* WARNING */
--color-warning-400: #FB923C
--color-warning-500: #F97316

/* DANGER */
--color-danger-400:  #F87171
--color-danger-500:  #EF4444

/* TEXT */
--color-text-primary:   #F1F5F9  /* Texte principal — quasi blanc */
--color-text-secondary: #94A3B8  /* Texte secondaire */
--color-text-tertiary:  #64748B  /* Labels, placeholders */
--color-text-disabled:  #334155  /* Éléments désactivés */
--color-text-inverse:   #0F172A  /* Texte sur fond clair (boutons amber) */
```

### 4.2 Semantic Color Mapping

```css
/* Viral Score Colors — système de notation */
--viral-grade-s:  #FFD700  /* S : 90-100 — Or pur */
--viral-grade-a:  #4ADE80  /* A : 75-89  — Vert fort */
--viral-grade-b:  #60A5FA  /* B : 60-74  — Bleu */
--viral-grade-c:  #FBBF24  /* C : 45-59  — Amber */
--viral-grade-d:  #F97316  /* D : 30-44  — Orange */
--viral-grade-f:  #F87171  /* F : 0-29   — Rouge */

/* Status Colors — publication workflow */
--status-draft:     #64748B  /* Gris */
--status-review:    #FBBF24  /* Amber — en attente */
--status-approved:  #60A5FA  /* Bleu — prêt */
--status-scheduled: #A78BFA  /* Violet — programmé */
--status-published: #4ADE80  /* Vert — publié */
--status-failed:    #F87171  /* Rouge — erreur */
```

### 4.3 Gradient Signatures

```css
/* BRAND GRADIENT — Signature BoostxAI */
--gradient-brand: linear-gradient(135deg, #F97316 0%, #EA580C 50%, #FB923C 100%);

/* GLOW GRADIENT — Éléments IA premium */
--gradient-ai: linear-gradient(135deg, #1E3A5F 0%, #1A2F4E 100%);

/* METRIC GLOW — Grandes métriques */
--gradient-metric: linear-gradient(180deg, #F59E0B20 0%, transparent 100%);

/* SURFACE GRADIENT — Cartes premium */
--gradient-surface: linear-gradient(
  145deg,
  rgba(255,255,255,0.04) 0%,
  rgba(255,255,255,0.01) 100%
);

/* HERO GRADIENT — Landing page */
--gradient-hero: radial-gradient(
  ellipse 80% 60% at 50% -10%,
  rgba(245, 158, 11, 0.15) 0%,
  rgba(59, 130, 246, 0.08) 50%,
  transparent 100%
);
```

---

## 5. Composants UI

### 5.1 Boutons

```
VARIANTS :

PRIMARY (Brand Amber)
┌─────────────────────────────────┐
│  ▶  Générer le Contenu           │
└─────────────────────────────────┘
Background: #F59E0B
Text: #0F172A (noir)
Hover: scale(1.02) + brightness(1.1)
Border: none
Padding: 10px 20px
Border-radius: 8px
Font: Inter 600, 15px

SECONDARY (Ghost)
┌─────────────────────────────────┐
│     Voir les détails            │
└─────────────────────────────────┘
Background: transparent
Border: 1px solid rgba(255,255,255,0.12)
Text: #F1F5F9
Hover: background rgba(255,255,255,0.06)

ACCENT (Blue — actions IA)
┌─────────────────────────────────┐
│  ⚡ Optimiser avec l'IA          │
└─────────────────────────────────┘
Background: #3B82F6
Text: white
Glow: 0 0 20px rgba(59,130,246,0.4)

DANGER
┌─────────────────────────────────┐
│  Supprimer la campagne          │
└─────────────────────────────────┘
Background: rgba(239,68,68,0.1)
Border: 1px solid rgba(239,68,68,0.3)
Text: #F87171
Hover: background rgba(239,68,68,0.2)

ICON BUTTON
┌────┐
│ ⋯  │    32×32px, radius 8px
└────┘

SIZES :
--btn-sm:   height 32px, padding 8px 14px, text 13px
--btn-md:   height 40px, padding 10px 20px, text 15px (default)
--btn-lg:   height 48px, padding 12px 24px, text 16px
--btn-xl:   height 56px, padding 14px 32px, text 18px
```

### 5.2 Cards

```
CARD ANATOMIE :

┌──────────────────────────────────────────┐  ← border: 1px solid rgba(255,255,255,0.06)
│  ┌──────────────────────────────────┐    │  ← background: #0D1117
│  │  [Card Header]                   │    │
│  │  Title + Subtitle + Actions      │    │
│  └──────────────────────────────────┘    │
│                                          │  padding: 24px
│  [Card Body]                             │
│  Contenu principal                       │
│                                          │
│  ┌──────────────────────────────────┐    │
│  │  [Card Footer — optionnel]       │    │
│  └──────────────────────────────────┘    │
└──────────────────────────────────────────┘
   border-radius: 12px
   box-shadow: --shadow-md

VARIANTS :
- card-default    : fond elevated, border subtle
- card-featured   : gradient-surface, border légèrement plus visible
- card-metric     : background avec gradient-metric (subtile lueur amber en haut)
- card-ai         : background gradient-ai + glow-blue subtle
- card-elevated   : shadow-xl + légèrement décalé (z-raised)
```

### 5.3 Viral Score Meter

Composant central et emblématique de BoostxAI.

```
DESIGN DU VIRAL SCORE METER :

              82
           ───────
         Viral Score

     ╭─────────────────╮
    ╱   ████████████░░   ╲      ← Arc de cercle 240°
   │    ████████████░░    │     couleur dynamique selon grade
    ╲   ████████████░░   ╱
     ╰─────────────────╯

        Grade : A-
   ─────────────────────
   Hook quality      ████░ 89
   Trend alignment   ███░░ 71
   Brand voice       █████ 95
   Timing            ██░░░ 58

COMPORTEMENT ANIMÉ :
- Au chargement : arc remplit depuis 0 jusqu'au score (800ms, spring easing)
- Score change : morphing fluide entre deux valeurs (400ms)
- Couleur : transition graduelle selon grade (vert → amber → rouge)
- Glow : intensité du glow proportionnelle au score
- Pulse : légère pulsation (scale 1.0 → 1.02 → 1.0) toutes les 3s pour scores S/A
```

### 5.4 Content Editor

```
ÉDITEUR DE CONTENU IA :

┌─────────────────────────────────────────────────────────────┐
│  ⚡ Contenu pour @DjamoApp                    [Type: Post ▾] │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  Votre argent, vos règles. Avec Djamo, gérez vos finances  │
│  comme jamais auparavant. 🇸🇳                               │
│                                                             │
│  280/280 caractères                          [← streaming] │
├─────────────────────────────────────────────────────────────┤
│  #Fintech  #Sénégal  #Djamo  #Finance            + Hashtag  │
├─────────────────────────────────────────────────────────────┤
│  Variante A  •  Variante B  •  Variante C                   │
└─────────────────────────────────────────────────────────────┘

│  PANNEAU LATÉRAL VIRAL SCORE                                │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│          [Viral Score Meter — 78]                           │
│                                                             │
│  ● Améliorez l'accroche (+ 8 pts)                          │
│  ● Ajoutez une question engageante (+ 5 pts)               │
│  ● Meilleure heure : 18h30 (+ 4 pts)                       │
│                                                             │
│  [⚡ Optimiser automatiquement]                              │
└─────────────────────────────────────────────────────────────┘
```

### 5.5 Metric Cards

```
METRIC CARD — Impressions :

┌────────────────────────┐
│  Impressions           │  ← Label, text-sm, color-text-secondary
│                        │
│  2.4M                  │  ← text-metric-lg, color-text-primary
│                        │
│  ↑ +18.3% vs semaine   │  ← text-sm, color-success-400
│  ░░░████████████       │  ← Sparkline 7j (SVG)
└────────────────────────┘
  Width: flex (min 160px)
  Padding: 20px
  Border-radius: 12px

VARIANTS :
- metric-positive : border-left 3px solid --color-success-500
- metric-negative : border-left 3px solid --color-danger-500
- metric-neutral  : border-left 3px solid --color-border-strong
- metric-featured : card-metric variant avec background spécial
```

### 5.6 Navigation Sidebar

```
SIDEBAR (240px — collapsible à 64px) :

┌────────────────────────────────────────┐
│  BoostxAI                   [≡]        │  ← Logo + collapse button
├────────────────────────────────────────┤
│  ┌──────────────────────────────────┐  │
│  │ 🔶 Djamo    [Active]  ▾          │  │  ← Brand selector dropdown
│  └──────────────────────────────────┘  │
├────────────────────────────────────────┤
│                                        │
│  NAVIGATION                            │
│  ─────────────────────────────────     │
│  ▣  Vue d'ensemble       [active]      │  ← Highlight amber
│  ✦  Créer du contenu                  │
│  📅 Calendrier                         │
│  📊 Analytics                          │
│  🚀 Campagnes                          │
│  🔮 Tendances                          │
│                                        │
│  WORKSPACE                             │
│  ─────────────────────────────────     │
│  👥 Équipe                             │
│  ⚙️  Paramètres                        │
│  💳 Abonnement                         │
│                                        │
├────────────────────────────────────────┤
│  ┌──────────────────────────────────┐  │
│  │  [Avatar] Aminata Diallo         │  │
│  │  Growth Plan · 847 crédits IA   │  │  ← Usage indicator
│  └──────────────────────────────────┘  │
└────────────────────────────────────────┘

COMPORTEMENT :
- Sticky dans le viewport
- Items avec hover : background rgba(255,255,255,0.04), border-radius 8px
- Item actif : background rgba(245,158,11,0.1) + border-left 2px solid #F59E0B
- Transition collapse : 200ms ease-out (icons restent visibles)
- Tooltip auto au survol en mode collapsed
```

### 5.7 Toast Notifications

```
TOAST (position : bottom-right) :

SUCCESS :
┌────────────────────────────────────────┐
│  ✓  Post publié sur @DjamoApp          │
│     Il y a 2 secondes · Voir le post → │
└────────────────────────────────────────┘
Border-left: 3px solid #22C55E
Background: #0D1117
Auto-dismiss: 5s

AI INSIGHT :
┌────────────────────────────────────────┐
│  ⚡ Tendance détectée : #FintechAfrica  │
│     Potentiel viral élevé · Créer →    │
└────────────────────────────────────────┘
Border-left: 3px solid #3B82F6
Background: #0D1117
Auto-dismiss: 10s (plus long = plus important)

ERROR :
┌────────────────────────────────────────┐
│  ✕  Échec de publication               │
│     Rate limit X atteint · Réessayer   │
└────────────────────────────────────────┘
Border-left: 3px solid #EF4444
```

---

## 6. Animations & Motion Design

### 6.1 Principes d'Animation

```
DURÉES :
--duration-instant:  50ms   /* Feedback immédiat (checkboxes, toggles) */
--duration-fast:    150ms   /* Micro-interactions (hover, focus) */
--duration-normal:  250ms   /* Transitions de composants */
--duration-slow:    400ms   /* Transitions de page */
--duration-story:   800ms   /* Animations narratives (score reveal) */
--duration-epic:   1200ms   /* Hero animations (onboarding) */

EASINGS :
--ease-default:  cubic-bezier(0.16, 1, 0.3, 1)    /* Spring-like */
--ease-in:       cubic-bezier(0.4, 0, 1, 1)
--ease-out:      cubic-bezier(0, 0, 0.2, 1)
--ease-spring:   cubic-bezier(0.175, 0.885, 0.32, 1.275)  /* Rebond léger */
--ease-smooth:   cubic-bezier(0.25, 0.46, 0.45, 0.94)
```

### 6.2 Animations Signatures

**Viral Score Reveal :**
```
Trigger : Nouvelle évaluation de contenu
1. Score counter : 0 → valeur finale (800ms, ease-out)
2. Arc de cercle : se remplit progressivement (800ms, ease-out)
3. Couleur : interpolation fluide (600ms)
4. Grade badge : fade + scale(0.8 → 1.0) + spring (400ms)
5. Breakdown rows : stagger 80ms chacun (fade-in + slide-left 4px)
6. Si grade S/A : particle burst amber (12 particules, 600ms)
```

**Content Streaming :**
```
Trigger : Génération de contenu IA en cours
- Texte apparaît caractère par caractère (simulation streaming)
- Cursor clignotant amber à la fin du texte
- Background du textarea : gradient subtil animé (shimmer)
- Viral Score meter : "Analyse en cours..." avec spinner
- À la fin : score reveal animation
```

**Page Transitions :**
```
Navigation entre pages :
1. Page sortante : opacity 1→0, translateY 0→-8px (200ms)
2. Page entrante : opacity 0→1, translateY 8px→0 (250ms)
3. Skeleton screens : shimmer animation pendant le fetch

Route changes (Framer Motion layoutId) :
- Éléments partagés entre pages morphent en place
- Ex: Brand card → Brand detail (shared layout animation)
```

**Dashboard Metrics Live Update :**
```
Trigger : Nouvelles données analytics (WebSocket)
- Ancienne valeur : slide up + fade out (200ms)
- Nouvelle valeur : slide in from bottom + fade in (200ms)
- Sparkline : redraw avec animation (300ms)
- Si uplift positif : flash vert subtil (200ms)
- Si baisse : flash rouge très subtil (200ms)
```

**Onboarding Spotlight :**
```
Étapes d'onboarding avec spotlight effect :
- Overlay sombre (rgba(0,0,0,0.7)) sur tout l'écran
- "Fenêtre" transparente autour de l'élément highlighted
- Border amber animé autour de la fenêtre (pulse)
- Bulle de tooltip avec arrow, slide-in depuis le bas
- Navigation entre étapes : morphing de la fenêtre spotlight
```

### 6.3 Loading States

```
SKELETON SCREENS (plutôt que spinners) :

Carte métrique skeleton :
┌────────────────────────┐
│  ▓▓▓▓▓▓▓▓░░░░░         │  ← Shimmer animation
│                        │
│  ▓▓▓▓▓▓░░░░░░          │
│                        │
│  ▓▓▓▓░░░░░░            │
└────────────────────────┘

Animation shimmer :
background: linear-gradient(
  90deg,
  rgba(255,255,255,0.03) 0%,
  rgba(255,255,255,0.08) 50%,
  rgba(255,255,255,0.03) 100%
);
background-size: 200% 100%;
animation: shimmer 1.5s infinite;

AI THINKING STATE :
- Trois points qui pulsent avec décalage (●●●)
- Couleur amber → blue → amber (boucle)
- Texte : "L'IA analyse votre contenu..."
```

---

## 7. User Flows Principaux

### 7.1 Flow : Onboarding (Nouveau Utilisateur)

```
STEP 1 — Inscription
[Landing Page]
    │ Clic "Démarrer gratuitement"
    ▼
[Page Signup] → Email + Password OU Google SSO OU X OAuth
    │ Succès
    ▼
STEP 2 — Organisation
[Setup Organisation]
    ├── Nom de l'organisation
    ├── Secteur d'activité (dropdown riche)
    └── Taille de l'équipe
    │ Continue
    ▼
STEP 3 — Connecter un compte X
[Connect X Account]
    ├── Bouton "Connecter @moncompte"
    ├── Redirect vers X OAuth
    └── Retour → confirmation du compte connecté
    │ Continue
    ▼
STEP 4 — IA Brand Analysis (spectaculaire)
[Analyse IA en cours — Progress Screen]
    ├── Animation : "L'IA analyse votre compte X..."
    ├── Progress steps visibles :
    │   ✓ Historique des 100 derniers posts analysé
    │   ✓ Ton et voix de marque identifiés
    │   ⟳ Score de visibilité actuel calculé...
    │   ○ Opportunités de croissance détectées
    └── Durée : 5-8 secondes (avec vrais appels API)
    │ Analyse complète
    ▼
STEP 5 — Rapport d'analyse initial
[Brand Audit Report]
    ├── Score de visibilité actuel : 23/100
    ├── Points forts détectés : [...]
    ├── 3 quick wins recommandés
    └── CTA : "Créer mon premier post IA"
    │
    ▼
[Dashboard Principal] ← FIN ONBOARDING
```

### 7.2 Flow : Créer un Post avec l'IA

```
[Dashboard ou Contenu]
    │ Clic "Créer du contenu"
    ▼
[Content Creator Page]
    │
    ├── ÉTAPE 1 — Contexte
    │   ├── Type : Post / Thread / Carrousel / Réponse
    │   ├── Intention : Notoriété / Engagement / Conversion / Éducatif
    │   └── Prompt optionnel : "Je veux parler de notre nouveau produit..."
    │
    ├── ÉTAPE 2 — Génération (streaming)
    │   ├── L'IA génère 3 variantes en streaming
    │   ├── Viral Score apparaît pour chaque variante
    │   └── Sélection de la variante préférée
    │
    ├── ÉTAPE 3 — Édition & Optimisation
    │   ├── Éditeur rich text (avec compteur X)
    │   ├── Viral Score temps réel à droite
    │   ├── Suggestions IA (améliorer accroche, hashtags, timing)
    │   └── Brand Safety indicator (vert = OK)
    │
    └── ÉTAPE 4 — Publication
        ├── Publier maintenant
        ├── Programmer (calendrier mini)
        └── Envoyer en approbation (si workflow activé)
```

### 7.3 Flow : Review & Approbation

```
[Email notification] "Nouveau contenu en attente de validation"
    │ Clic sur le lien
    ▼
[Content Review Page — Layout côte à côte]
    │
    ├── GAUCHE : Aperçu du post (simulateur X)
    ├── DROITE :
    │   ├── Informations (auteur, créé le, brand)
    │   ├── Viral Score breakdown
    │   ├── Brand Safety report
    │   ├── Commentaires internes (fil)
    │   └── Actions :
    │       ├── ✓ Approuver → programmé automatiquement
    │       ├── ✎ Demander modifications → notification auteur
    │       └── ✕ Refuser → archivé avec raison
    │
    └── [Si approuvé] → Confirmation + scheduling
```

### 7.4 Flow : Analytics Deep Dive

```
[Sidebar] → Analytics
    ▼
[Analytics Hub — Période sélectable : 7j / 30j / 90j / Custom]
    │
    ├── OVERVIEW TAB
    │   ├── Métriques clés (impressions, engagement, followers gained)
    │   ├── Graphique évolution 30j (interactif)
    │   └── Top 5 posts de la période
    │
    ├── CONTENT PERFORMANCE TAB
    │   ├── Tableau des posts avec métriques
    │   ├── Filtres : type, score, status, date
    │   └── Clic sur un post → Detail drawer
    │
    ├── AUDIENCE TAB
    │   ├── Croissance followers (graphique)
    │   ├── Données démographiques (si X fournit)
    │   └── Meilleurs créneaux d'engagement
    │
    └── AI INSIGHTS TAB
        ├── "Ce qui fonctionne pour votre marque"
        ├── Corrélations IA (topics + engagement)
        ├── Recommandations d'amélioration
        └── Comparaison avec benchmarks du secteur
```

---

## 8. Pages & Écrans Détaillés

### 8.1 Landing Page

```
SECTION 1 — HERO (100vh)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  [Navigation]
  ┌──────────────────────────────────────────────────────────┐
  │  BoostxAI                    Fonctionnalités  Tarifs     │
  │                              Documentation   Se connecter │
  │                              [Démarrer gratuitement →]   │
  └──────────────────────────────────────────────────────────┘

  [Background : Gradient radial amber + particules animées]

  ┌──────────────────────────────────────────────────────────┐
  │                                                          │
  │   Vous possédez votre marque.                            │
  │   Nous possédons la technologie                          │
  │   qui la rend impossible à ignorer.                      │
  │                                                          │
  │   [Text display-2xl, gradient brand sur "impossible"]    │
  │                                                          │
  │   La plateforme IA premium qui multiplie                 │
  │   par 10 la visibilité de votre marque sur X.           │
  │   Conçue pour les champions africains.                   │
  │                                                          │
  │   [Démarrer gratuitement →]  [Voir la démo]             │
  │                                                          │
  │   Djamo · Orange Sénégal · Socium · Thunes · LebFay     │
  │   [Logos clients en ligne, grayscale opacity 60%]        │
  └──────────────────────────────────────────────────────────┘

  [Hero Screenshot : Dashboard animé, scroll reveal]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
SECTION 2 — SOCIAL PROOF
  "Nos clients voient en moyenne ×12 leur engagement en 30 jours"

  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐
  │  +847%   │  │  2.4M    │  │   94/100 │  │  < 3s    │
  │ Followers│  │Impressions│  │Viral avg │  │ Génération│
  └──────────┘  └──────────┘  └──────────┘  └──────────┘

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
SECTION 3 — PRODUCT SHOWCASE (Feature Tabs)
  [Onglet 1] Génération IA  →  Screenshot éditeur + viral score
  [Onglet 2] Viral Predictor → Démo animée du score meter
  [Onglet 3] Analytics       → Dashboard métriques
  [Onglet 4] Brand Safety    → Illustration du pipeline

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
SECTION 4 — TESTIMONIALS
  Cards testimonial avec avatar, nom, poste, marque, citation

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
SECTION 5 — PRICING (voir page dédiée)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
SECTION 6 — CTA FINAL
  "Rejoignez 500+ marques africaines qui dominent X."
  [Démarrer maintenant — 14 jours gratuits, sans carte bancaire]

FOOTER
  Liens, social media, legal, langue (FR/EN)
```

### 8.2 Dashboard Principal

```
LAYOUT GLOBAL :
┌──────────┬────────────────────────────────────────────────────┐
│          │  [Header : Brand Selector + Date range + Actions]  │
│          ├────────────────────────────────────────────────────┤
│ SIDEBAR  │                                                    │
│  240px   │  MAIN CONTENT AREA                                 │
│          │                                                    │
│ [voir    │                                                    │
│  §5.6]   │                                                    │
│          │                                                    │
└──────────┴────────────────────────────────────────────────────┘

MAIN CONTENT — DASHBOARD OVERVIEW :

┌─────────────────────────────────────────────────────────────┐
│  Bonjour Aminata ✦  •  Djamo  •  Mercredi 10 mai 2026      │
├─────────────────────────────────────────────────────────────┤

ROW 1 — MÉTRIQUES CLÉS (4 colonnes)
┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌────────────────┐
│ Impressions  │ │ Engagement   │ │ Followers +  │ │ Viral Score    │
│              │ │              │ │              │ │ Moyen          │
│    2.4M      │ │    4.7%      │ │    +1,247    │ │      78        │
│  ↑ +18%      │ │  ↑ +2.1pts  │ │  ↑ +12%      │ │   ↑ +5pts      │
│  [sparkline] │ │  [sparkline] │ │  [sparkline] │ │  [mini meter]  │
└──────────────┘ └──────────────┘ └──────────────┘ └────────────────┘

ROW 2 — GRAPHIQUE PRINCIPAL + ACTIVITY FEED (2 colonnes)
┌──────────────────────────────────────────┐ ┌────────────────────────┐
│  Performance sur 30 jours                │ │  Activité récente      │
│                                          │ │  ────────────────────  │
│  [Graphique ligne interactif]            │ │  ✓ Post publié 18h30   │
│  Métriques : Impressions / Reach /       │ │    "Votre argent..."   │
│  Engagement (toggle)                     │ │    78 ViralScore       │
│                                          │ │                        │
│  [Highlight interactif au hover]         │ │  ⟳ Génération en cours │
│                                          │ │    "Nouveau produit..." │
│                                          │ │                        │
│                                          │ │  📅 Programmé 20h00    │
│                                          │ │    "Cette semaine..."  │
│                                          │ │                        │
│                                          │ │  ⚡ Tendance détectée   │
│                                          │ │    #FintechAfrica      │
│                                          │ │    [Créer un post →]   │
└──────────────────────────────────────────┘ └────────────────────────┘

ROW 3 — TOP POSTS + AI RECOMMENDATIONS (2 colonnes)
┌──────────────────────────────────────────┐ ┌────────────────────────┐
│  Top Posts cette semaine                 │ │  IA Insights           │
│  ─────────────────────────────────────   │ │  ────────────────────  │
│  1. "Votre argent, vos règles..."        │ │  💡 Vos posts avec     │
│     48.2K impressions · 92 ViralScore   │ │     une question        │
│                                          │ │     reçoivent 3x plus  │
│  2. "Fintech en Afrique 🚀"              │ │     d'engagement        │
│     31.7K impressions · 84 ViralScore   │ │                        │
│                                          │ │  ⏰ Vos meilleures     │
│  3. "Comment Djamo révolutionne..."      │ │     heures : 8h, 13h,  │
│     28.1K impressions · 79 ViralScore   │ │     18h30              │
│                                          │ │                        │
│  [Voir tous les posts →]                 │ │  📈 Hashtag émergent : │
│                                          │ │     #AfricanStartup    │
└──────────────────────────────────────────┘ └────────────────────────┘
```

### 8.3 Content Creator Page

```
LAYOUT : 3 colonnes (sidebar options | éditeur central | panneau IA)

┌──────────────┬─────────────────────────────────┬──────────────────┐
│ OPTIONS      │   ÉDITEUR PRINCIPAL             │ PANNEAU IA       │
│  160px       │   Flex                          │   320px          │
├──────────────┼─────────────────────────────────┼──────────────────┤
│              │                                 │                  │
│ Type contenu │ ┌────────────────────────────┐  │  ╭───────────╮   │
│ ○ Post       │ │ [Variante A] [B] [C]       │  │ ╱    78    ╲  │
│ ● Thread     │ ├────────────────────────────┤  │ │  ViralScore│  │
│ ○ Carrousel  │ │                            │  │  ╲          ╱   │
│ ○ Réponse    │ │  Texte du post ici...      │  │   ╰──A-────╯   │
│              │ │  ▌cursor amber             │  │                  │
│ ─────────    │ │                            │  │ Facteurs:        │
│              │ │                            │  │ Hook      ●●●●○  │
│ Intention    │ │                            │  │ Trend     ●●●○○  │
│ ○ Notoriété  │ │                            │  │ Brand     ●●●●●  │
│ ● Engagement │ │                            │  │ Timing    ●●○○○  │
│ ○ Conversion │ ├────────────────────────────┤  │                  │
│ ○ Éducatif   │ │ #Fintech #Sénégal #Djamo  │  │ ─────────────    │
│              │ ├────────────────────────────┤  │ Suggestions :    │
│ ─────────    │ │ 247/280   [📷] [🔗] [📅]  │  │                  │
│              │ └────────────────────────────┘  │ ● Améliorez      │
│ Ton          │                                 │   l'accroche     │
│ ○ Pro        │ [BRAND SAFETY : ✓ Approuvé]     │   +8 pts →       │
│ ● Bold       │                                 │                  │
│ ○ Casual     │ ┌────────────────────────────┐  │ ● Ajoutez une    │
│ ○ Éducatif   │ │ Publier maintenant          │  │   question       │
│              │ │ Programmer  [📅 18h30 ▾]   │  │   engageante     │
│              │ │ Envoyer en approbation      │  │   +5 pts →       │
│              │ └────────────────────────────┘  │                  │
│              │                                 │ [⚡ Tout optimiser]│
└──────────────┴─────────────────────────────────┴──────────────────┘
```

### 8.4 Calendar View (Calendrier Éditorial)

```
LAYOUT : Vue mois avec drawer latéral pour détails

┌────────────────────────────────────────────────────────────────┐
│  MAI 2026                 ←  →    [+ Créer]  [Vue: Mois ▾]   │
├────────────────────────────────────────────────────────────────┤
│   LUN    MAR    MER    JEU    VEN    SAM    DIM                │
├────────────────────────────────────────────────────────────────┤
│                                         3      4               │
│                                  ┌──────┐                     │
│                                  │ 18h30│                     │
│                                  │Post  │                     │
│                                  │ 🟢92 │                     │
│                                  └──────┘                     │
├────────────────────────────────────────────────────────────────┤
│   5      6      7      8      9      10     11                 │
│          ┌──────┐      ┌──────┐      ┌──────┐                 │
│          │ 8h00 │      │13h00 │      │18h30 │                 │
│          │Thread│      │ Post │      │Carou.│                 │
│          │ 🟡78 │      │ 🟢84 │      │ ⏳   │                 │
│          └──────┘      └──────┘      └──────┘                 │
├────────────────────────────────────────────────────────────────┤
...
```

**Codes couleurs sur le calendrier :**
- Vert (●) : Publié avec succès
- Bleu (●) : Programmé — approuvé
- Amber (●) : En attente d'approbation
- Violet (●) : Draft sauvegardé
- Rouge (●) : Échec de publication

### 8.5 Analytics Page

```
LAYOUT : Filtres en haut, contenu en grille responsive

┌─────────────────────────────────────────────────────────────────┐
│  Analytics · Djamo    [7j ▾]  [Post ▾]  [Exporter →]           │
├─────────────────────────────────────────────────────────────────┤

SECTION 1 — KPI OVERVIEW (4 métriques featured)
┌────────────┐ ┌────────────┐ ┌────────────┐ ┌────────────────┐
│ Impressions│ │ Reach      │ │ Engagement │ │ Followers +    │
│   2.4M     │ │   1.8M     │ │   4.7%     │ │   +1,247       │
│ ↑ +18.3%   │ │ ↑ +14.2%   │ │ ↑ +2.1pts  │ │ ↑ +890 vs N-1 │
└────────────┘ └────────────┘ └────────────┘ └────────────────┘

SECTION 2 — GRAPHIQUE PRINCIPAL
┌─────────────────────────────────────────────────────────────────┐
│  [Toggle: Impressions | Reach | Engagement | Followers]         │
│                                                                 │
│  [Graphique ligne interactif — hover révèle détail par jour]    │
│                                                                 │
│  Annotations automatiques IA sur les pics :                     │
│  ● "Pic dû au post viral #FintechAfrica du 7 mai"              │
└─────────────────────────────────────────────────────────────────┘

SECTION 3 — CONTENT PERFORMANCE TABLE
┌──┬─────────────────────────────┬────────┬────────┬──────┬───────┐
│# │ Contenu                     │Impressi│Engagem.│Score │ Type  │
├──┼─────────────────────────────┼────────┼────────┼──────┼───────┤
│1 │ "Votre argent, vos règles…" │ 48.2K  │  7.3%  │  92  │ Post  │
│2 │ "Fintech en Afrique 🚀..."  │ 31.7K  │  5.1%  │  84  │Thread │
│3 │ "Comment Djamo révolutionne"│ 28.1K  │  4.8%  │  79  │ Post  │
└──┴─────────────────────────────┴────────┴────────┴──────┴───────┘
  [Clic sur une ligne → Detail Drawer latéral]

SECTION 4 — AI INSIGHTS PANEL
┌─────────────────────────────────────────────────────────────────┐
│  IA Insights — Semaine du 5 au 11 mai 2026                      │
│  ─────────────────────────────────────────────────────────────  │
│  💡 Vos threads performent 2.8x mieux que vos posts simples.    │
│     Recommandation : augmenter la fréquence des threads.        │
│                                                                 │
│  ⏰ Votre audience est la plus active entre 8h-9h et 18h-19h.  │
│     Prochain post recommandé : jeudi 12 mai à 18h30.           │
│                                                                 │
│  📈 #FintechAfrica en forte croissance (+340% cette semaine).   │
│     [Créer un post sur ce hashtag →]                            │
└─────────────────────────────────────────────────────────────────┘
```

### 8.6 Viral Predictor — Page Dédiée

```
LAYOUT : Interface de test en temps réel

┌─────────────────────────────────────────────────────────────────┐
│  🔮 Viral Predictor                              Guide d'usage  │
├─────────────────────────────────────────────────────────────────┤

ZONE DE SAISIE (gauche 60%)
┌─────────────────────────────────────────────────────────────────┐
│  Testez votre contenu avant publication                         │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                                                          │  │
│  │  Collez ou écrivez votre contenu ici...                  │  │
│  │                                                          │  │
│  │  [cursor]                                                │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                 │
│  Marque : [Djamo ▾]    Langue : [Français ▾]                   │
│                                                                 │
│  [Analyser maintenant →]   (ou analyse automatique après 1s)   │
└─────────────────────────────────────────────────────────────────┘

RÉSULTATS (droite 40%)
┌─────────────────────────────────────────────────────────────────┐
│                                                                 │
│         ╭─────────────────────────────╮                        │
│        ╱           78 / 100           ╲                       │
│       │         ████████████░░░        │                       │
│        ╲           Grade : A-         ╱                       │
│         ╰─────────────────────────────╯                        │
│                                                                 │
│  ANALYSE DÉTAILLÉE :                                            │
│  ──────────────────                                             │
│  Accroche              ████████░░  83                          │
│  Alignement tendances  ██████░░░░  61                          │
│  Voix de marque        █████████░  90                          │
│  Longueur optimale     ████████░░  80                          │
│  Hashtags              ███████░░░  72                          │
│  Timing suggéré        ████░░░░░░  45  ← opportunité           │
│                                                                 │
│  TOP 3 AMÉLIORATIONS :                                          │
│  1. Ajoutez une question dans les 20 premiers mots (+12 pts)   │
│  2. Publiez à 18h30 au lieu de maintenant (+8 pts)             │
│  3. Ajoutez #AfricanStartup qui trend (+6 pts)                 │
│                                                                 │
│  Potentiel estimé : 35 000 - 52 000 impressions                │
│                                                                 │
│  [✦ Appliquer toutes les suggestions]  [Ouvrir dans l'éditeur] │
└─────────────────────────────────────────────────────────────────┘
```

### 8.7 Settings / Brand Configuration

```
LAYOUT : Tabs verticaux

TABS :
├── Profil de marque
├── Voix de marque (IA)
├── Brand Safety rules
├── Intégrations (X connecté)
├── Équipe & permissions
└── Danger zone

ONGLET "VOIX DE MARQUE" :
┌─────────────────────────────────────────────────────────────────┐
│  Voix de marque IA — Djamo                                      │
│  ──────────────────────────────────────────────────────────     │
│                                                                 │
│  Ton général                                                    │
│  ● Professionnel     ○ Décontracté    ○ Bold    ○ Éducatif    │
│                                                                 │
│  Valeurs à communiquer (tags)                                   │
│  [Innovation ×] [Confiance ×] [Accessibilité ×] [+ Ajouter]   │
│                                                                 │
│  Sujets à éviter                                                │
│  [Politique ×] [Concurrents nommément ×] [+ Ajouter]           │
│                                                                 │
│  Mots-clés signature (toujours inclure si pertinent)            │
│  [Djamo ×] [Fintech ×] [Sénégal ×] [Afrique ×] [+ Ajouter]   │
│                                                                 │
│  Niveau de formalité     ●─────────────────○                   │
│                       Très formel      Très décontracté        │
│                          [Modéré — valeur actuelle]             │
│                                                                 │
│  [⚡ Régénérer le profil IA depuis vos 100 derniers posts]      │
│                                                                 │
│  [Sauvegarder les modifications]                                │
└─────────────────────────────────────────────────────────────────┘
```

---

## 9. Design Responsive & Mobile

### 9.1 Breakpoints

```css
--breakpoint-sm:  640px   /* Mobile landscape */
--breakpoint-md:  768px   /* Tablet portrait */
--breakpoint-lg:  1024px  /* Tablet landscape / Small laptop */
--breakpoint-xl:  1280px  /* Desktop */
--breakpoint-2xl: 1536px  /* Large desktop */
```

### 9.2 Adaptations Mobile (< 768px)

```
SIDEBAR → Bottom Navigation Bar (5 icônes)
┌────────────────────────────────────┐
│  ▣  ✦  📅  📊  ⚙️                 │
│  Home Créer Cal. Stats Param.      │
└────────────────────────────────────┘

DASHBOARD → Stack vertical (1 colonne)
- Métriques : scroll horizontal (swipeable cards)
- Graphique : simplifié (7j par défaut)
- Activity feed : collapsé par défaut

CONTENT CREATOR → Mode plein écran
- Options : drawer bottom (swipe up)
- Panneau IA : accessible via bouton flottant
- Éditeur : fullscreen, keyboard-aware

CALENDAR → Vue semaine par défaut (plus lisible)
```

### 9.3 PWA (Progressive Web App)

```
MANIFEST.JSON :
- display: "standalone"
- theme_color: "#080B10"
- background_color: "#080B10"
- icons: 192px, 512px (maskable)

OFFLINE CAPABILITIES :
- Dashboard cached (service worker)
- Drafts accessibles offline
- Synchronisation automatique au retour en ligne

PUSH NOTIFICATIONS (mobiles) :
- Post publié avec succès
- Approbation requise
- Tendance détectée
- Rapport hebdomadaire
```

---

## 10. Accessibilité

### 10.1 Standards WCAG 2.1 AA

```
CONTRASTES DE COULEURS MINIMUM :
- Texte normal (< 18px) : ratio 4.5:1
- Grand texte (≥ 18px ou 14px bold) : ratio 3:1
- Composants UI, graphiques : ratio 3:1

VÉRIFICATIONS :
- color-text-primary (#F1F5F9) sur bg-base (#080B10) : ratio 17.2:1 ✓
- color-text-secondary (#94A3B8) sur bg-elevated (#0D1117) : ratio 7.1:1 ✓
- color-brand-500 (#F59E0B) sur bg-base (#080B10) : ratio 8.4:1 ✓

NAVIGATION CLAVIER :
- Tab order logique
- Focus rings visibles (amber, 2px offset)
- Skip to main content link
- Toutes les actions accessibles sans souris

SCREEN READERS :
- Aria-labels sur tous les boutons icon
- Aria-live regions pour les updates temps réel
- Descriptions alternatives pour les graphiques
- Viral Score : annoncé avec contexte ("Score viral 78 sur 100, grade A-")

MOTION :
- Respect prefers-reduced-motion
- Toutes les animations désactivables
- Pas d'animation auto-play > 5s
```

---

## 11. Patterns d'Interaction Avancés

### 11.1 Command Palette (⌘K)

```
[⌘K ou Ctrl+K] → Ouvre une palette de commandes globale

┌─────────────────────────────────────────────────────────────────┐
│  🔍  Rechercher ou créer...                              [Esc]  │
├─────────────────────────────────────────────────────────────────┤
│  ACTIONS RAPIDES                                                │
│  ✦  Nouveau post                              ⌘N               │
│  ✦  Nouveau thread                                             │
│  📅 Voir le calendrier                        ⌘K →            │
│  📊 Ouvrir les analytics                                        │
├─────────────────────────────────────────────────────────────────┤
│  BRANDS                                                         │
│  🔶 Djamo                                                       │
│  🔷 Orange Sénégal                                             │
├─────────────────────────────────────────────────────────────────┤
│  RÉSULTATS DE RECHERCHE                                         │
│  [Résultats filtrés en temps réel]                             │
└─────────────────────────────────────────────────────────────────┘

Comportement :
- Open : scale(0.96 → 1.0) + fade-in (150ms)
- Backdrop blur (backdrop-filter: blur(8px))
- Fuzzy search sur : posts, brands, pages, actions
```

### 11.2 Drag & Drop Calendrier

```
INTERACTIONS CALENDRIER :
- Drag d'un post vers un autre créneau : repositionnement
- Drop zone highlight (border amber dashed) au survol
- Confirmation : snap animation + toast "Reprogrammé"
- Undo disponible 5s dans le toast

POST CARD (draggable) :
┌──────────────────────┐   ← grabbed : shadow-xl + légère rotation 2°
│  18h30               │      cursor: grabbing
│  Post · Score 84     │      opacity: 0.85
│  "Votre argent..."   │
└──────────────────────┘
```

### 11.3 Tooltips Enrichis

```
TOOLTIP IA — sur Viral Score :
                  ┌─────────────────────────────────────┐
                  │  Score Viral 84/100                 │
                  │                                     │
                  │  Ce score prédit le potentiel viral │
                  │  de votre post selon 9 facteurs.    │
                  │                                     │
                  │  Vos points forts :                 │
                  │  ✓ Excellente voix de marque        │
                  │  ✓ Accroche engageante              │
                  │                                     │
                  │  À améliorer :                      │
                  │  ○ Timing (publiez à 18h30)         │
                  │                                     │
                  │  [Voir l'analyse complète →]        │
                  └─────────────────────────────────────┘

Caractéristiques :
- Max-width: 320px
- Delay: 400ms (évite les tooltips intempestifs)
- Arrow pointing vers l'élément
- Dismiss au clic à l'extérieur
- Keyboard accessible (focus déclenche le tooltip)
```

### 11.4 Contextual Right-Click Menu

```
Clic droit sur un post dans le calendrier :
┌────────────────────────────────┐
│  ✎  Éditer                     │
│  📋 Dupliquer                  │
│  ⏰ Reprogrammer               │
│  ✓  Approuver                  │
│  ─────────────────────────     │
│  📊 Voir les métriques         │
│  📤 Partager                   │
│  ─────────────────────────     │
│  🗑  Supprimer                  │
└────────────────────────────────┘
```

### 11.5 Empty States (États Vides)

```
PREMIER POST (état vide) :

        ╭──────────────────────────────╮
        │                              │
        │   [Illustration futuriste]   │
        │   (astronaute / fusée        │
        │    style dark, minimal)      │
        │                              │
        │   Votre page X vous attend   │
        │                              │
        │   Créez votre premier post   │
        │   optimisé par l'IA en       │
        │   moins de 30 secondes.      │
        │                              │
        │   [✦ Créer mon premier post] │
        │                              │
        ╰──────────────────────────────╯

PAS DE RÉSULTATS (recherche) :

        ╭──────────────────────╮
        │   Aucun résultat     │
        │   pour "xyz"         │
        │                      │
        │   [Créer "xyz" →]    │
        ╰──────────────────────╯
```

---

## Checklist Design System — Prêt pour Production

```
COMPOSANTS DE BASE :
☑ Boutons (6 variants, 4 tailles, états loading/disabled)
☑ Inputs (text, textarea, select, checkbox, radio, toggle)
☑ Cards (default, featured, metric, ai)
☑ Badges & Tags (status, categorie, score)
☑ Avatars (user, brand, group)
☑ Navigation (sidebar, topbar, breadcrumb, tabs)
☑ Modals & Drawers (confirmation, form, detail)
☑ Toast notifications (success, error, warning, ai)
☑ Tooltips (simple, enrichi IA)
☑ Dropdown menus
☑ Date/Time picker (publication scheduling)
☑ Progress indicators (linear, circular, step)

COMPOSANTS SPÉCIALISÉS :
☑ Viral Score Meter
☑ Content Editor (avec streaming)
☑ Brand Safety Indicator
☑ Analytics Charts (line, bar, donut)
☑ Calendar (month, week, day views)
☑ Sparkline mini-charts
☑ Command Palette
☑ Onboarding Spotlight

FONDATIONS :
☑ Tokens (spacing, radius, shadow, z-index)
☑ Typographie (scale complète, familles)
☑ Couleurs (palette, sémantique, gradients)
☑ Animations (durées, easings, patterns nommés)
☑ Icons (Lucide React — 1000+ icônes cohérentes)
☑ Breakpoints responsive
☑ Dark mode (mode par défaut, light mode optionnel)
☑ Accessibilité (WCAG 2.1 AA)
```

---

*Document préparé par : Architecture & Design Team BoostxAI*  
*Destinataire suivant : Équipe Design (Stitch) pour implémentation Figma / React + Tailwind*  
*Classification : CONFIDENTIEL — Ne pas distribuer*  
*Version suivante : après validation Product + Founders*
