✅ Stack Frontend Anticipée pour BoostxAI (Phase 1 prête à l’emploi)
Voici la stack frontend optimisée, légère et premium que je recommande fortement, en accord total avec ton préconisation et avec l’architecture déjà validée par Claude Code.
Stack Frontend Recommandée
Couche
Technologie
Justification
Framework Principal
Next.js 15 (App Router + React 19)
Meilleure perf, Server Components, Streaming SSR, Edge Runtime, SEO parfait, PWA facile
Langage
TypeScript 5.x
Type safety end-to-end (surtout avec tRPC)
Styling
Tailwind CSS 4
Léger, ultra-rapide, design premium facile, excellent DX
Composants UI
Radix UI + Tailwind
Primitives accessibles, headless, base parfaite pour un design system luxe
Animations
Framer Motion 12 (principal) + GSAP 3.12 pour les animations très complexes
Framer Motion = parfait pour le Viral Score Meter, micro-interactions fluides et spring physics
Gestion d’État
Zustand (global) + TanStack Query v5 (server state)
Léger, performant, simple
Données Temps Réel
Supabase Realtime (WebSockets)
Mises à jour live du dashboard, notifications, statut de publication
Formulaires
React Hook Form + Zod
Performance + validation type-safe
API Client
tRPC (end-to-end typesafety)
Recommandé dans l’architecture – zéro boilerplate
Design System
Tokens Tailwind + shadcn/ui (optionnel mais très recommandé)
Base ultra-premium, facilement customisable
Icônes
Lucide React
Légères, cohérentes, 1000+ icônes
Déploiement
Vercel (priorité) ou AWS Amplify / CloudFront
Optimisé Next.js
Pourquoi cette stack est idéale pour BoostxAI ?
	•	Très légère → Pas de surcharge (on évite les gros UI kits comme Material ou Ant Design).
	•	Premium & Futuriste → Facile de reproduire exactement le design system décrit dans frontenddesignboostxAI.md (dark mode profond, glows amber/blue, Viral Score Meter animé, etc.).
	•	Performance maximale → Server Components + Streaming + Edge Functions = sensation “instantanée”.
	•	DX exceptionnel → Tu vas adorer développer avec ça.
	•	Scalable → Parfait pour passer à une équipe de plusieurs développeurs frontend.
Structure de dossiers recommandée (Next.js 15)
app/
├── (auth)/
├── (dashboard)/
│   ├── layout.tsx
│   ├── page.tsx
│   ├── brands/[brandId]/
│   ├── content/
│   ├── analytics/
│   └── ...
├── api/trpc/          # tRPC routes
├── components/
│   ├── ui/            # shadcn + custom (Button, Card, ViralScoreMeter...)
│   ├── layout/
│   ├── brand/
│   └── common/
├── lib/
├── hooks/
├── store/             # Zustand
└── styles/globals.css

Veux-tu que je te prépare maintenant :
	1	Le tailwind.config.ts complet avec tous les design tokens (couleurs, typographie, shadows, animations) du document frontend ?
	2	Les premiers composants clés (Viral Score Meter, Card Metric, Sidebar, etc.) en code ?
	3	Ou on continue directement avec les prompts de Phase 1 que je t’ai donnés précédemment ?
Dis-moi ce que tu veux en priorité.