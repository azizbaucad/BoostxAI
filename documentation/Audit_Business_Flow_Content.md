Audit Business — Flow /content (AI Content Creator)
Résumé Exécutif
Le flow content est la fonctionnalité cœur de valeur de BoostxAI. En l'état, il ne génère pas de contenu réel, affiche les données d'une seule marque pour tous les clients, et ne complète aucune action de bout en bout. Il ne peut pas être mis en production tel quel.

🔴 Critiques — Bloquants Business
1. L'IA ne génère rien de réel
Le bouton "Generate" affiche en rotation 3 textes codés en dur sur Djamo/Fintech pour tous les utilisateurs. Il n'y a aucun appel à une API IA. C'est la promesse produit centrale — elle n'est pas tenue.

2. Chaque client voit les données Djamo
La marque active est hardcodée : id: "1", handle @DjamoApp, hashtags #Fintech #Senegal #Djamo. Un client PME sénégalaise quelconque voit les données Djamo dans son éditeur. Risque de confusion et de perte de confiance immédiat.

3. Les variantes A/B/C sont cosmétiques
Cliquer sur Variant B ou C ne change pas le contenu affiché. L'utilisateur croit avoir 3 alternatives — il voit toujours le même texte. C'est une fausse fonctionnalité.

4. Les crédits ne sont jamais consommés
Générer du contenu ne déduit aucun crédit. Le compteur affiché dans la sidebar (847 credits) est une valeur fixe non connectée. Le modèle économique en SaaS crédit est court-circuité.

🟠 Importants — Régressions UX
5. Après publication, la page est vide
Après un publish réussi, le router redirige vers /content?contentId=X — mais la page ne lit jamais ce paramètre contentId. L'utilisateur atterrit sur un éditeur vide sans confirmation visuelle de ce qu'il vient de créer.

6. /content/list est inaccessible
La page de liste des contenus existe (/content/list) mais aucun lien ne pointe vers elle dans la navigation. Les utilisateurs ne peuvent pas retrouver leurs contenus publiés passés.

7. La duplication du client API crée une incohérence auth
Le formulaire de publication utilise un fetch brut avec sa propre constante API_BASE, doublon de lib/api.ts. Si le token d'auth change de format, un seul endroit sera mis à jour — l'autre tombera silencieusement.

🟡 Améliorations — Impact Conversion
8. Aucune confirmation avant publication immédiate
Un clic sur "Publier" envoie le post directement sur X. Aucune modale de confirmation. Pour une PME, publier par erreur un brouillon sur son compte Twitter est un incident réel.

9. Pas de guidance première connexion
Un nouvel utilisateur arrive sur une page vide sans instructions. Pas de placeholder guidé, pas d'exemple de sujet, pas d'onboarding progressif. Le taux d'activation en souffrira.

10. useSearchParams sans <Suspense>
Next.js 16 exige un boundary <Suspense> autour de useSearchParams. Sans lui, le build de production peut afficher un avertissement ou dégrader le SSR.

Priorité de Correction Recommandée

| # | Correction | Priorité |
|---|---|---|
| 1 | Brancher l'appel IA réel (OpenAI / Anthropic / backend) | P0 |
| 2 | Résoudre le hardcoding Djamo → utiliser activeBrand dynamiquement | P0 |
| 3 | Implémenter les 3 vraies variantes A/B/C | P1 |
| 4 | Consommer les crédits à la génération | P1 |
| 5 | Charger le contenu si ?contentId= présent | P1 |
| 6 | Ajouter un lien sidebar vers /content/list | P2 |
| 7 | Unifier les appels API via lib/api.ts | P2 |
| 8 | Modale de confirmation avant publish | P2 |
| 9 | Wrapper useSearchParams dans <Suspense> | P2 |
| 10 | Empty state avec guidance first-time user | P3 |