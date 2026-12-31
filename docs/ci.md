# Guide d'intégration continue

**État : le workflow n'est pas encore écrit.** Ce guide décrit ce qu'il devra faire. Il ira dans `.github/workflows/ci.yml` et utilisera les mêmes conteneurs que le développement.

| Événement                             | Contrôles | Déploiement |
| ------------------------------------- | --------- | ----------- |
| Pull request vers `develop` ou `main` | Oui       | Non         |
| Push sur `develop`, fusion comprise   | Oui       | Non         |
| Push sur `main`, fusion comprise      | Oui       | Oui         |

## Les tâches

| Tâche    | Rôle                                                                           |
| -------- | ------------------------------------------------------------------------------ |
| `checks` | Mise en forme, lint, types, tests                                              |
| `build`  | Construit les images de production, sans les conserver                         |
| `deploy` | Met à jour le serveur si `checks` et `build` ont réussi, uniquement sur `main` |

`deploy` est ignorée tant que la variable `SSH_HOST` n'existe pas dans GitHub. Sa configuration est dans le [guide de déploiement](deploiement.md#activer-le-déploiement-automatique).

## Quand un contrôle échoue

Ouvrir la tâche en rouge dans l'onglet Actions, puis relancer le même contrôle sur sa machine :

| Contrôle      | Commande                                       |
| ------------- | ---------------------------------------------- |
| Mise en forme | `docker compose exec app npm run format:check` |
| Lint          | `docker compose exec app npm run lint`         |
| Types         | `docker compose exec app npm run typecheck`    |
| Tests         | `docker compose exec app npm test`             |
| Construction  | `docker build -f docker/prod/Dockerfile .`     |

`npm run format` corrige la mise en forme.
