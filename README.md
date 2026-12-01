# intelliops-test-multi-tools

Repository de laboratoire destiné à observer les sorties console natives de plusieurs outils CI/CD exécutés dans un même step GitHub Actions.

Les échecs présents ici sont **intentionnels**. Ils proviennent de véritables défauts dans de petites applications réalistes et ne sont ni simulés, ni reformattés. Les workflows n'ajoutent pas de séparateurs, ne filtrent pas les logs et utilisent les reporters standards des outils.

## Scénarios

| Workflow | Application | Commandes exécutées dans le même step | Résultat attendu |
| --- | --- | --- | --- |
| `javascript-tools.yml` | TypeScript/Vite | ESLint, Jest, Vitest, Vite | ESLint et Vite réussissent ; Jest et Vitest échouent |
| `browser-tools.yml` | JavaScript/Express | Cypress, Playwright | Les deux suites échouent successivement |
| `python-tools.yml` | Python | Ruff, pytest | Les deux outils échouent successivement |
| `php-tools.yml` | PHP | PHPStan, PHPUnit | Les deux outils échouent successivement |
| `java-tools.yml` | Java/Maven | compilation Maven, tests JUnit | La compilation réussit puis JUnit échoue |
| `install-test-build.yml` | TypeScript/Vite | installation, tests, compilation | L'installation réussit, les tests échouent, la compilation continue et réussit |
| `docker-trivy.yml` | JavaScript/Docker | Docker Build, Trivy | Le build réussit puis Trivy échoue sur de vraies vulnérabilités |
| `parallel-tools.yml` | TypeScript/Vite | ESLint et Vitest en parallèle | ESLint réussit et Vitest échoue ; leurs sorties sont naturellement entrelacées |

Chaque workflow peut être lancé manuellement avec `workflow_dispatch` et s'exécute aussi lors d'un push sur `main` lorsque ses fichiers concernés changent.

## Principe de continuation après erreur

Lorsqu'un scénario doit continuer après un échec, le shell mémorise le code de sortie de chaque commande, exécute les suivantes, puis quitte avec un code non nul. Aucune ligne n'est injectée dans la sortie entre les outils et leurs flux ne passent par aucun filtre.

Ce repository ne contient aucun webhook, secret, SDK ni intégration IntelliOps.
