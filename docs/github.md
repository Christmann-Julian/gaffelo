# Guide GitHub

Les contrôles et le déploiement automatiques décrits ici ne sont pas encore en place, voir le [guide d'intégration continue](ci.md#reste-à-faire).

## Les branches

| Branche      | Rôle                                              | On y arrive par                                |
| ------------ | ------------------------------------------------- | ---------------------------------------------- |
| `main`       | Ce qui est en production. Chaque push est déployé | Une pull request depuis `develop` ou `hotfix/` |
| `develop`    | Le travail terminé, en attente de mise en ligne   | Une pull request depuis une branche de travail |
| `type/sujet` | Une fonctionnalité, une correction ou autre       | Créée depuis `develop`, supprimée après fusion |

On ne pousse jamais directement sur `main` ni sur `develop`.

Une branche de travail porte le type de son commit principal, puis un sujet court en minuscules : `feat/mode-survie`, `fix/import-chesscom`, `docs/guide-github`.

## Du code à `develop`

1. Partir de `develop` à jour :

   ```bash
   git switch develop
   git pull
   git switch -c feat/mode-survie
   ```

2. Travailler, puis committer :

   ```bash
   git add <fichiers>
   git commit -m "feat: ajoute le mode survie"
   ```

3. Lancer les [vérifications](developpement.md#vérifier-avant-de-pousser), puis pousser :

   ```bash
   git push -u origin feat/mode-survie
   ```

4. Ouvrir une pull request **vers `develop`**. Voir [Écrire une pull request](#écrire-une-pull-request).
5. Attendre les contrôles et la relecture de l'autre développeur. Puis merge.

Si `develop` a avancé et crée un conflit :

```bash
git fetch origin
git merge origin/develop
```

## Mettre en production

1. Ouvrir une pull request de `develop` vers `main`, par exemple `chore: mise en production du 15 janvier`.
2. Fusionner avec **Create a merge commit**.
3. Suivre le déploiement dans l'onglet Actions. Lancer ensuite ce que la pull request demande en production. Ne pas supprimer `develop`.

En cas de problème : [revenir en arrière](deploiement.md#revenir-en-arrière).

## Écrire un commit

Le projet suit [Conventional Commits](https://www.conventionalcommits.org/fr/v1.0.0/), sans portée :

```
type: description
```

- **Type** : en anglais, dans la liste ci-dessous.
- **Description** : en français, au présent, sans majuscule ni point final.

| Type       | Pour                                             |
| ---------- | ------------------------------------------------ |
| `feat`     | Une nouvelle fonctionnalité                      |
| `fix`      | Une correction de bug                            |
| `docs`     | La documentation seule                           |
| `style`    | La mise en forme du code, sans effet sur le site |
| `refactor` | Une réécriture sans changement de comportement   |
| `perf`     | Une amélioration de performance                  |
| `test`     | Des tests seuls                                  |
| `build`    | Les dépendances, Docker                          |
| `ci`       | Le workflow GitHub Actions                       |
| `chore`    | Le reste                                         |

Un changement incompatible prend un `!`, expliqué dans le corps du commit :

```
feat!: renomme la variable ENGINE_PROCESSES

BREAKING CHANGE: remplacer ENGINE_PROCESSES par ENGINE_WORKERS dans docker/prod/.env avant de déployer.
```

## Écrire une pull request

Le titre commence par le numéro de ticket suivi d'une courte description : `#12: ajoute le mode survie `.

La description suit ce modèle :

```
Besoins: proposer un entraînement sans fin

Changements:
- ajoute la page du mode survie
- augmente la difficulté par paliers
- enregistre le meilleur score

À lancer en production: importer les puzzles avec `node ace puzzles:import`
```

Ne mettre « À lancer en production » que s'il y a quelque chose à lancer. Les migrations passent toutes seules, ne pas les indiquer.

Une pull request de `develop` vers `main` reprend la liste des tickets qui sont merge en titre et la liste des changements en description.

### Activer le déploiement

Voir le [guide de déploiement](deploiement.md#activer-le-déploiement-automatique).
