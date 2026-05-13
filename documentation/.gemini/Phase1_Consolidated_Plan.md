# BoostxAI — Plan d'Implémentation Front-end (Phase 1)

Ce document consolide les informations issues des spécifications MVP techniques, fonctionnelles, du Design System (Phase 0/1) et de la stratégie virale, pour fournir un plan d'action d'implémentation strict.

## 1. Fondation & Configuration (Step 1)
**Objectif :** Aligner l'application Next.js 15 sur le Design System et préparer les outils de styling et d'animation.
- **`tailwind.config.ts`** : Intégration de la palette de couleurs (Dark Mode first, accents Amber/Blue), du système d'espacement, du border-radius, des ombres lumineuses (glows) et des typographies (Satoshi, Inter, JetBrains Mono). Ajout des animations custom (shimmer, pulse).
- **`globals.css`** : Définition des variables CSS natives (Design Tokens) pour faciliter l'usage de gradients dynamiques et d'animations complexes.
- **`next.config.ts`** : Configuration des optimisations d'images, headers de sécurité, et potentiellement des réécritures API (pour la liaison avec le backend NestJS à venir).

## 2. Architecture des Dossiers & Routage (Step 2)
**Objectif :** Créer la structure `app/` suivant les spécifications de la Phase 1.
- `(auth)/login` et `(auth)/signup`
- `(dashboard)/layout.tsx` (Intégrant la Sidebar et le Topbar)
- `(dashboard)/page.tsx` (Dashboard principal avec métriques clés)
- `(dashboard)/content/page.tsx` (Content Creator avec éditeur IA)
- `(dashboard)/calendar/page.tsx` (Calendrier éditorial)
- `(dashboard)/analytics/page.tsx` (Analytics Deep Dive)
- `(dashboard)/brands/page.tsx` (Gestion de la marque)

## 3. UI Components Core — Design System (Step 3)
**Objectif :** Construire les briques réutilisables basées sur Radix UI, Tailwind et Framer Motion.
- **Boutons & Badges** : Boutons primaires (Amber), secondaires (Ghost), IA (Blue avec glow), statuts.
- **Cartes (Cards)** : Cartes standards, métriques (`MetricCard`), interactives avec animations `framer-motion`.
- **Formulaires & Inputs** : Champs texte, éditeur riche, sélecteurs avec états focus (Amber ring).

## 4. Composants Signatures & Premium (Step 4)
**Objectif :** Implémenter les éléments différenciants de BoostxAI.
- **`ViralScoreMeter`** : Composant SVG/Framer Motion complexe affichant le score viral (arc de cercle) avec transitions fluides des couleurs et particules pour les scores S/A.
- **`Sidebar` & Navigation** : Menu de navigation rétractable (collapsible) persistant.
- **`ContentEditor` (Streaming AI)** : Éditeur de texte simulant l'arrivée caractère par caractère du contenu généré, avec intégration du composant Viral Score.
- **Toast Notifications** : Système de notifications contextuelles (succès, insights IA).

## 5. State Management & tRPC (Step 5)
**Objectif :** Connecter la logique métier au front-end.
- **Zustand** : Création des stores globaux (`useBrandStore` pour la marque active, `useUIStore` pour la sidebar/modals).
- **tRPC + TanStack Query** : Initialisation du client tRPC (mocké ou préparé pour le backend réel) pour le fetch de données et les mutations (génération de contenu, analytics).

## 6. Assemblage des Pages Principales (Step 6)
**Objectif :** Relier les composants dans les vues principales pour le MVP.
- **Dashboard Overview** : Assemblage des `MetricCard`, graphiques de performance et flux d'activité.
- **Content Creator View** : Intégration de l'éditeur, des panneaux latéraux de configuration (ton, intention) et des résultats de l'IA (Viral Predictor en direct).
- **Analytics & Calendrier** : Maquettage avancé des listes de posts et de la vue mensuelle.

---
*Ce plan servira de source de vérité pour le développement des prochaines étapes.*