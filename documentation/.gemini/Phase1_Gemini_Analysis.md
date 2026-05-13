# Phase 1 : Roadmap Produit, Go-to-Market et Exécution (Projet BoostxAI)

## 1. User Stories & Priorisation MVP (MoSCoW - 3 premiers mois)

**Persona clé pour le MVP :** L'équipe Marketing / Growth (Startups et PME africaines en forte croissance).

### MUST HAVE (Indispensable pour le MVP interne et la Beta Privée)
*   **En tant que** CMO, **je veux** connecter le compte X de ma marque en un clic via OAuth **pour** que l'IA puisse commencer à analyser notre historique.
*   **En tant que** Social Media Manager, **je veux** définir le "Ton de Voix" de ma marque (formel, décalé, éducatif, etc.) avec quelques mots-clés **pour** que l'IA génère du contenu fidèle à notre identité.
*   **En tant que** Créateur de contenu, **je veux** générer instantanément un "Thread" (fil de tweets) à partir d'une simple idée ou d'un lien (URL) **pour** gagner plusieurs heures de rédaction.
*   **En tant que** Responsable Marketing, **je veux** consulter le "Viral Predictor Score" sur un brouillon généré **pour** valider son potentiel avant de le publier.
*   **En tant que** CM, **je veux** planifier ou publier immédiatement mon contenu généré directement depuis l'interface BoostxAI **pour** ne pas avoir à copier-coller dans un autre outil.
*   **En tant que** Fondateur, **je veux** un dashboard simple indiquant le reach, les impressions et l'engagement des posts générés par BoostxAI **pour** mesurer le ROI de l'outil.

### SHOULD HAVE (Important, mais peut attendre une itération post-MVP immédiat)
*   **En tant que** CMO, **je veux** créer plusieurs "Workspaces" ou "Brands" dans mon compte **pour** gérer des projets ou des filiales distinctes.
*   **En tant que** Social Media Manager, **je veux** que l'IA me suggère de manière proactive des sujets "Trending" dans mon secteur (Trend jacking) **pour** surfer sur l'actualité.
*   **En tant que** CMO d'une Scale-up, **je veux** un système d'approbation (Draft -> Review -> Publish) **pour** garantir la Brand Safety avant toute publication.

### COULD HAVE (Bonus / Nice-to-have pour le Launch Public)
*   **En tant que** Créateur, **je veux** que l'IA génère automatiquement des images de haute qualité pour accompagner mes tweets **pour** augmenter le taux d'engagement visuel.
*   **En tant que** Responsable Marketing, **je veux** une intégration avec X Ads **pour** booster automatiquement avec du budget payant les tweets qui performent bien organiquement.

### WON'T HAVE (Exclu du MVP - reporté à la V2)
*   **En tant que** CM, **je veux** gérer d'autres réseaux sociaux (LinkedIn, Instagram) depuis la plateforme. *(Focus exclusif sur X pour la domination algorithmique initiale).*
*   **En tant que** CEO, **je veux** une application mobile native. *(La v1 sera 100% web responsive).*

---

## 2. Roadmap Détaillée 6 Mois

**Mois 1-2 : Fondations & MVP Interne**
*   **Jalons :** Finalisation de l'architecture backend, intégration API X (Twitter), développement de l'agent IA "Générateur & Predictor".
*   **Livrables clés :**
    *   Connexion OAuth fonctionnelle (X).
    *   Moteur de génération de texte avec adaptation du ton.
    *   Algorithme V1 du *Viral Predictor Score*.
    *   Interface web minimaliste (Dark mode, orientée prompt).
*   **Dépendances :** Validation des limites d'API de X, sélection finale du modèle LLM (OpenAI/Anthropic) pour le backend.

**Mois 3-4 : Beta Privée ("White-Glove Onboarding")**
*   **Jalons :** Lancement auprès des 10-15 "Design Partners" exclusifs. Itération rapide basée sur les retours réels.
*   **Livrables clés :**
    *   Système d'Analytics v1 (Reach, Engagement, Croissance).
    *   Workflows d'approbation simples (Brouillon -> Publication).
    *   Mise en place de l'infrastructure de billing (Stripe).
*   **Dépendances :** Succès du recrutement des Design Partners (Startups/Licornes ciblant une hypercroissance).

**Mois 5-6 : Launch Public & Scaling Initial**
*   **Jalons :** Lancement officiel (Product Hunt, RP). Ouverture des inscriptions en self-service.
*   **Livrables clés :**
    *   Module "Trend Jacker" (veille automatisée de l'actualité X).
    *   Landing page haute conversion, pricing live.
    *   Génération Multimodale V1 (Texte + Image AI).
*   **Dépendances :** Stabilité de la plateforme sous charge, exécution parfaite de la stratégie Go-to-Market.

---

## 3. Pricing Final (SaaS Premium)

Le modèle est basé sur la valeur perçue (ROI en visibilité) et les ressources IA (Crédits).
*Taux estimé : 1 USD = 600 FCFA.*

| Fonctionnalités | STARTER (PME / Startups) | GROWTH (Scale-ups / Agences) | ENTERPRISE (Licornes / Grands Comptes) |
| :--- | :--- | :--- | :--- |
| **Prix Mensuel (USD)** | **$99 / mois** | **$399 / mois** | **Sur devis (Dès $1,999 / mois)** |
| **Prix Mensuel (FCFA)** | ~59 400 FCFA | ~239 400 FCFA | À partir de ~1 199 400 FCFA |
| **Nombre de Brands/Comptes X**| 1 Compte | Jusqu'à 3 Comptes | Illimité |
| **Utilisateurs (Sièges)** | 1 Utilisateur | Jusqu'à 5 Utilisateurs | Illimité |
| **Crédits IA Mensuels** | 500 crédits (Génération & Analyse) | 2 500 crédits | Illimité |
| **Viral Predictor** | Score standard | Score avancé + Analyse marché | Custom Model (entraîné sur la marque) |
| **Génération Multimodale** | Texte & Threads uniquement | Texte + Images AI exclusives | Texte + Images + Vidéos courtes |
| **Brand Safety & Workflows** | Publication directe | Brouillon & Approbation | Workflows complexes, Audit Logs |
| **Support** | Email (48h) | Prioritaire (Slack connect, 12h) | CSM Dédié, SLA 99.9% |

---

## 4. Go-to-Market Strategy (Afrique + International)

**Phase 1 : Levier d'Exclusivité (Mois 1 à 4)**
*   **Mécanique :** Création d'une *Waitlist* ultra-premium. On ne s'inscrit pas, on "demande un accès".
*   **Marché Africain :** Cibler directement les fondateurs et CMOs du Top 100 des startups africaines (Fintech, Edtech, Logistique) via des messages personnalisés sur LinkedIn (Outbound qualitatif).
*   **Contenu "Build in Public" :** Partager sur le propre compte X de BoostxAI les coulisses de la construction de l'outil et les résultats impressionnants des Beta testeurs (anonymisés si besoin).

**Phase 2 : L'Effet de Levier "Thought Leadership" (Mois 5)**
*   **Partenariats Stratégiques :** S'associer avec des influenceurs B2B, des investisseurs (VCs) et des accélérateurs. Leur offrir des licences gratuites pour leurs startups en portefeuille en échange de visibilité.
*   **Lead Magnet Premium :** Publier des rapports data-driven du type *"L'Analyse de l'algorithme X en 2026 : Ce que les Licornes Africaines ont compris"*, téléchargeable contre un email, pour nourrir le pipeline commercial.

**Phase 3 : Launch Public & Amplification (Mois 6)**
*   **Product Hunt :** Campagne orchestrée pour être #1 Product of the Day, ce qui attire historiquement un trafic massif d'early adopters internationaux et de médias tech.
*   **X Ads Intelligentes :** Utiliser BoostxAI pour gérer notre propre acquisition payante sur X, prouvant ainsi l'efficacité de l'outil (Dogfooding). Ciblage des mots-clés liés au marketing SaaS et social media B2B.

---

## 5. Metrics de Succès (KPIs)

**Phase 1 (MVP interne et Beta - Mois 1 à 4) :**
*   **Activation Rate :** % de Beta testeurs qui lient leur compte X et génèrent au moins 3 contenus la première semaine. *(Cible : >80%)*
*   **Engagement Lift :** % d'augmentation moyenne des impressions / engagements des clients Beta par rapport à leur historique pré-BoostxAI. *(Cible : +300%)*
*   **NPS (Net Promoter Score) de la Beta :** Pour valider l'adéquation produit-marché (Product-Market Fit) avant le lancement public. *(Cible : >60)*

**Phase 2 (Launch Public & Scaling - Mois 5 à 12) :**
*   **MRR (Monthly Recurring Revenue) :** Revenu récurrent mensuel. *(Cible M6 : $20k - Cible M12 : $100k)*
*   **CAC (Customer Acquisition Cost) vs LTV (Lifetime Value) :** S'assurer que le coût d'acquisition (notamment international via ads) est rentabilisé rapidement, avec un ratio idéal de 1:3 ou mieux.
*   **Viral Predictor Accuracy :** Corrélation mesurée entre le score prédit par l'IA de BoostxAI et les impressions réelles constatées post-publication. *(Cible : Corrélation forte, r > 0.7)*
*   **Nombre d'utilisateurs sur la Waitlist convertis en clients payants.**