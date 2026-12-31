# Guide de développement

Tout tourne dans des conteneurs. Seuls Docker et git sont nécessaires sur la machine. Les versions de Node, PostgreSQL, Mailpit et Adminer sont fixées dans `docker/dev/`, donc identiques pour tous.

Toutes les commandes se lancent depuis la racine du projet.

## Première installation

```bash
cp .env.example .env
docker compose run --rm --no-deps app node ace generate:key
docker compose up -d --wait
docker compose exec app node ace migration:run
docker compose exec app node ace db:seed
```

Le premier démarrage installe les dépendances et prend plus de temps que les suivants.

Pour que l'éditeur connaisse les types, copier aussi les dépendances sur la machine :

```bash
docker compose run --rm editor
```

| Service         | Adresse                                                                                       |
| --------------- | --------------------------------------------------------------------------------------------- |
| Site            | http://localhost:3333                                                                         |
| E-mails         | http://localhost:8025 (Mailpit)                                                               |
| Base de données | http://localhost:8080/?pgsql=db&username=gaffelo&db=gaffelo (Adminer), mot de passe `gaffelo` |
| PostgreSQL      | `localhost:5432`, utilisateur et mot de passe `gaffelo`, bases `gaffelo` et `gaffelo_test`    |

## Comptes de test

`db:seed` crée trois comptes, des parties déjà analysées et quelques puzzles. Le relancer remet ces comptes à zéro.

| E-mail                 | Mot de passe | Compte                                    |
| ---------------------- | ------------ | ----------------------------------------- |
| `admin@gaffelo.com`    | `admin`      | Rôle `admin`, offre gratuite, sans partie |
| `freeuser@gaffelo.com` | `freeuser`   | Offre gratuite, 20 parties                |
| `subuser@gaffelo.com`  | `subuser`    | Premium offert, 34 parties, 2 séances     |

Ces comptes n'existent qu'en développement.

## Moteur et tâches

Le service `worker` importe les parties, lance Stockfish et envoie les e-mails. Le site, lui, ne lance jamais Stockfish.

```bash
docker compose logs -f worker                               # suivre les analyses
docker compose exec app node ace puzzles:import             # vrais puzzles de Lichess
docker compose exec app node ace analyze <pseudo>           # juger un joueur sans rien enregistrer
docker compose exec app node ace games:detect               # après un changement des règles de détection
```

Après avoir changé les règles de `services/detection`, augmenter `DETECTOR_VERSION` : `games:detect` rejuge alors les parties déjà évaluées, sans relancer le moteur.

Pour essayer le paiement, remplir les variables `STRIPE_*` de `.env` avec des clés de test.

`.env` contient `COMPOSE_FILE=docker/dev/compose.yaml` : c'est ce qui permet d'écrire `docker compose` sans préciser le fichier.

## Au quotidien

```bash
docker compose up -d --wait       # démarrer
docker compose logs -f app        # suivre le serveur
docker compose down               # arrêter, les données sont conservées
```

Une modification de code est prise en compte sans redémarrage, côté React comme côté serveur.

Toute commande `node`, `npm` ou `ace` passe par le conteneur :

```bash
docker compose exec app node ace make:migration games
docker compose exec app node ace migration:run
docker compose exec app npm install chess.js
```

## Vérifier avant de pousser

```bash
docker compose exec app npm run format      # corrige la mise en forme
docker compose exec app npm run lint
docker compose exec app npm run typecheck
docker compose exec app npm test
```

Une seule suite : `npm test -- unit`. Un seul fichier : `npm test -- --files="tests/functional/auth.spec.ts"`.

Les tests utilisent `gaffelo_test`, jamais les données de développement.

## Après avoir récupéré le travail de l'autre

- `package-lock.json` a changé : `docker compose restart app` réinstalle les dépendances, puis `docker compose run --rm editor` met à jour celles de l'éditeur. Même chose après un `npm install`, sans le redémarrage.
- Une migration est arrivée : `docker compose exec app node ace migration:run`.
- `docker/dev/` a changé : `docker compose up -d --build --wait`.

## Problèmes courants

- **L'éditeur ne trouve pas les types.** Le site utilise les dépendances d'un volume Docker, l'éditeur celles du dossier `node_modules` de la machine. Lancer `docker compose run --rm editor`, puis dans VS Code « TypeScript: Restart TS Server ». `npm run typecheck` dit si l'erreur est réelle.
- **Port déjà utilisé.** Les ports 3333, 24678, 5432, 8025 et 8080 doivent être libres.
- **Rechargement lent.** Les fichiers sont relus deux fois par seconde, car Docker Desktop ne transmet pas leurs changements. Sous Windows, placer le projet dans WSL accélère les accès au disque.
- **Droits refusés sous Linux.** Le conteneur écrit avec l'utilisateur 1000. Si le vôtre est différent (`id -u`), il faut lui donner accès au dossier.
- **Repartir de zéro.** `docker compose down -v` supprime les volumes, **donc toutes les données locales**. Reprendre ensuite à `docker compose up -d --wait`.
