# intelliops-test-multi-tools

Laboratoire CI/CD multi-plateforme utilisé pour valider la détection et le regroupement d'incidents par IntelliOps. La partie principale est un service TypeScript de gestion de commandes avec calcul du panier, réductions, stock, livraison, validation et API HTTP.

## Application de commandes

Le service se trouve dans `apps/javascript` et expose :

- `GET /health` pour le contrôle de santé ;
- `POST /orders` pour valider une commande, calculer sa réduction et sa livraison, puis réserver le stock de façon atomique ;
- des erreurs HTTP structurées pour les requêtes invalides et le stock insuffisant.

Les montants sont représentés en centimes entiers. Les tests panier couvrent notamment l'arrondi des réductions, les tests stock vérifient l'agrégation et l'absence de réservation partielle, et les tests d'intégration exercent réellement le serveur HTTP.

```sh
cd apps/javascript
npm ci
npm run lint
npm test
npm run build
PORT=3000 npm start
```

## Pipelines

Les mêmes contrôles sont définis dans :

- `.github/workflows/ci.yml` ;
- `.gitlab-ci.yml` ;
- `Jenkinsfile`.

Ils exécutent le lint, les tests panier, stock et API dans des jobs ou stages distincts, puis compilent l'application. La construction, la publication Docker Hub et le déploiement isolé ne sont possibles que si toutes les validations réussissent. Chaque image utilise un tag propre à la plateforme et à l'exécution ; son digest est conservé comme artefact.

Les identifiants Docker Hub sont fournis uniquement par les coffres de secrets des plateformes :

- `DOCKERHUB_USERNAME` ;
- `DOCKERHUB_TOKEN` ;
- `DOCKERHUB_IMAGE`.

Le dépôt Docker Hub dédié doit être privé. Le workflow GitHub vérifie cette propriété avant toute publication.

## Scénarios d'incident

Les scénarios et leurs causes techniques sont décrits dans [`docs/intelliops-scenarios.md`](docs/intelliops-scenarios.md). Chaque panne doit être introduite sur une branche `intelliops/scenario-*` et produire les sorties natives de Vitest, TypeScript, Docker ou du contrôle HTTP. La branche `main` n'est pas utilisée pour les régressions.

Les anciens workflows `*-tools.yml` et les autres petites applications restent disponibles comme laboratoire historique de formats de logs multi-outils.
