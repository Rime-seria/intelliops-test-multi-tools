# Scénarios IntelliOps

| ID | Branche | Régression réelle | Échec attendu |
| --- | --- | --- | --- |
| A | `intelliops/scenario-a-discount-rounding` | Le calcul de réduction tronque au lieu d'arrondir au centime le plus proche. | `Cart tests` |
| B | `intelliops/scenario-b-stock-reservation` | La réservation contrôle chaque ligne séparément au lieu d'agréger les SKU identiques. | `Stock tests` |
| C | `intelliops/scenario-c-cart-and-stock` | Les régressions A et B sont présentes dans la même révision. | `Cart tests` et `Stock tests`, indépendamment |
| D | `intelliops/scenario-d-build-import` | Le serveur importe un module inexistant. | `Application build` après validations |
| E | `intelliops/scenario-e-incomplete-image` | L'étage final omet le fichier JavaScript principal compilé. | `Isolated test deployment and HTTP check` |
| F | `intelliops/scenario-f-deploy-port` | Le conteneur écoute sur un port différent de celui contrôlé. | `Isolated test deployment and HTTP check` |
| G | même révision que A | La révision A est relancée sans modification. | Même job, même trace native et même fingerprint attendu |
| H | `intelliops/scenario-h-new-cart-error` | Le calcul applique la réduction à une seule unité au lieu de toute la quantité. | `Cart tests`, avec une erreur différente de A |
| I | `intelliops/e2e-baseline` | Toutes les régressions sont absentes. | Aucun échec ; image publiée, déployée et contrôlée |

## Discipline d'exécution

1. Exécuter et conserver une livraison verte de `intelliops/e2e-baseline`.
2. Créer chaque branche de scénario depuis cette référence verte.
3. Ne modifier ni les assertions métier ni les commandes des pipelines pour masquer un défaut.
4. Pour G, relancer exactement le même SHA et conserver les deux identifiants de build.
5. Pour I, relancer la branche de base, sans fusionner une régression dans `main`.

## Points IntelliOps à contrôler

- Un stage réellement exécuté et en échec doit être distingué d'un stage ignoré à cause d'une dépendance.
- Les scénarios A et G doivent être dédupliqués ; H doit créer un événement différent.
- C doit produire deux échecs indépendants et deux jeux de logs.
- Sur Jenkins, comparer la sortie native et le graphe de flow lorsque `wfapi` marque un stage ignoré `FAILED`. Certains retours `wfapi` peuvent recopier l'erreur du stage réellement fautif sur le stage ignoré ; cette divergence doit être documentée, pas corrigée dans IntelliOps pendant le test.
