# Guide de déploiement

**État : le déploiement automatique n'est pas encore en place.** Ce guide décrit le fonctionnement prévu. Voir [Reste à faire](#reste-à-faire).

Chaque push sur `main` mettra le site à jour, sans intervention :

1. GitHub lance les contrôles du [guide d'intégration continue](ci.md). Si l'un échoue, rien n'est déployé.
2. GitHub se connecte au serveur en SSH.
3. Le serveur récupère ce commit, construit les images, passe les migrations, puis remplace les services de `docker/prod/compose.yaml`. L'ancienne version reste en ligne pendant la construction et les migrations.
4. Le déploiement est vert dans l'onglet Actions une fois que l'application répond.

| Service   | Rôle                                                                  |
| --------- | --------------------------------------------------------------------- |
| `caddy`   | HTTPS, certificat automatique. Seul service ouvert sur l'extérieur    |
| `web`     | L'application                                                         |
| `worker`  | Import des parties, Stockfish, e-mails, tâches planifiées             |
| `migrate` | Passe les migrations, puis s'arrête. Les autres attendent sa réussite |
| `db`      | PostgreSQL                                                            |

## Première mise en ligne

Il faut un serveur Linux avec git, Docker et Docker Compose, les ports 22, 80 et 443 ouverts, et un nom de domaine qui pointe vers lui. Le serveur construit les images donc il faut prévoir au moins 4 Go de mémoire.

1. Sur le serveur, en administrateur, créer l'utilisateur qui déploie et son dossier :

   ```bash
   sudo useradd --create-home --shell /bin/bash --groups docker deploy
   sudo install -d -o deploy -g deploy /srv/gaffelo
   sudo -iu deploy
   ```

   Le groupe `docker` donne des droits équivalents à ceux de l'administrateur. Ne pas réutiliser ce compte pour autre chose. La suite se fait avec l'utilisateur `deploy`.

2. Donner au serveur un accès en lecture au dépôt :

   ```bash
   ssh-keygen -t ed25519 -N "" -f ~/.ssh/id_ed25519
   cat ~/.ssh/id_ed25519.pub
   ```

   Ajouter la clé affichée dans GitHub, **Settings → Deploy keys**, sans cocher « Allow write access ». Puis cloner :

   ```bash
   git clone --branch main git@github.com:<compte>/gaffelo.git /srv/gaffelo
   ```

3. Créer la configuration :

   ```bash
   cd /srv/gaffelo/docker/prod
   cp .env.example .env
   chmod 600 .env
   ```

   | Variable                      | Contenu                                                           |
   | ----------------------------- | ----------------------------------------------------------------- |
   | `DOMAIN`                      | Nom de domaine, sans `https://`                                   |
   | `APP_KEY`                     | Clé de chiffrement. La commande pour la créer est dans le fichier |
   | `DB_PASSWORD`                 | Mot de passe de la base, fixé au premier démarrage                |
   | `ENGINE_PROCESSES`            | Parties analysées en même temps : cœurs du serveur moins un       |
   | `PLATFORM_CONTACT`            | Adresse où Lichess et Chess.com peuvent nous joindre              |
   | `MAIL_FROM_ADDRESS`, `SMTP_*` | Expéditeur et serveur d'envoi des e-mails                         |
   | `STRIPE_*`                    | Facultatif, voir plus bas                                         |

   Garder une copie de `APP_KEY` en lieu sûr : la changer déconnecte tous les joueurs.

4. Démarrer :

   ```bash
   docker compose up -d --build --wait
   docker compose ps -a
   ```

   `migrate` doit indiquer `Exited (0)`, les autres services `Up`.

5. Charger les puzzles de Lichess (licence CC0), une seule fois :

   ```bash
   docker compose exec worker node ace puzzles:import
   ```

Les comptes de démonstration ne sont jamais créés en production. Pour donner le rôle admin à un joueur déjà inscrit :

```bash
docker compose exec db psql -U gaffelo -c "update users set role = 'admin' where email = 'adresse@exemple.fr'"
```

## Activer le déploiement automatique

À faire une seule fois, après la première mise en ligne.

1. Sur sa machine, hors du dépôt, créer la clé que GitHub utilisera pour se connecter au serveur :

   ```bash
   ssh-keygen -t ed25519 -N "" -C github-actions -f gaffelo-deploy
   ```

   Ajouter le contenu de `gaffelo-deploy.pub` au fichier `/home/deploy/.ssh/authorized_keys` du serveur, avec l'utilisateur `deploy`, puis lancer `chmod 600` sur ce fichier.

2. Relever l'identité du serveur :

   ```bash
   ssh-keyscan -t ed25519 <adresse du serveur>
   ```

   Vérifier que la clé affichée est celle de `/etc/ssh/ssh_host_ed25519_key.pub` sur le serveur.

3. Dans GitHub, **Settings → Secrets and variables → Actions**, créer dans cet ordre :

   | Nom               | Type     | Contenu                                            |
   | ----------------- | -------- | -------------------------------------------------- |
   | `SSH_KEY`         | Secret   | Contenu de `gaffelo-deploy`, la clé privée         |
   | `SSH_KNOWN_HOSTS` | Secret   | Ligne affichée par `ssh-keyscan`                   |
   | `SSH_USER`        | Variable | `deploy`                                           |
   | `SSH_HOST`        | Variable | Même adresse qu'à l'étape 2. Active le déploiement |

4. Supprimer `gaffelo-deploy` et `gaffelo-deploy.pub` de sa machine.

Pour suspendre les déploiements, supprimer la variable `SSH_HOST`.

## Activer Premium

Dans Stripe, créer un produit avec un prix mensuel, puis un webhook vers `https://<domaine>/stripe/webhook` avec les événements `customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.deleted` et `invoice.paid`. Activer aussi le portail client.

Reporter ensuite `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` et `STRIPE_PRICE_ID` dans `.env`, puis `docker compose up -d`. Seul le webhook ouvre Premium, jamais la page de retour du paiement.

## Mettre à jour

Fusionner `develop` dans `main` (voir le [guide GitHub](github.md#mettre-en-production)), puis suivre le déploiement dans l'onglet Actions.

Sur le serveur, GitHub lance ces commandes, où `<commit>` est celui qui vient d'être poussé :

```bash
set -e
cd /srv/gaffelo
git fetch origin main
git checkout --detach <commit>
cd docker/prod
docker compose build
docker compose run --rm -T migrate
docker compose up -d --wait web
docker compose up -d --wait
docker image prune -f
```

La sauvegarde quotidienne doit être en place. Avant de fusionner une migration qui modifie ou supprime des données, faire en plus une sauvegarde à la main (voir plus bas).

Le site est coupé quelques secondes pendant le remplacement de `web`. Le worker finit ses analyses en cours, deux minutes au plus. Si la construction ou une migration échoue, l'ancienne version reste en ligne.

Deux changements se terminent sur le serveur, depuis `/srv/gaffelo/docker/prod` :

- `.env` : le modifier, puis `docker compose up -d --wait`. Une nouvelle variable s'ajoute avant la fusion qui l'utilise.
- `Caddyfile` : après le déploiement, `docker compose restart caddy`.

## Revenir en arrière

Dans l'onglet Actions, ouvrir la dernière exécution de `main` qui fonctionnait et relancer sa tâche `deploy`. Elle redéploie son propre commit. GitHub le permet pendant 30 jours.

Annuler ensuite la modification fautive par une pull request, sinon le prochain push sur `main` la remet en ligne.

Si GitHub est indisponible, sur le serveur, avec l'utilisateur `deploy` :

```bash
cd /srv/gaffelo
git checkout --detach <commit>
cd docker/prod
docker compose up -d --build --wait
```

Les migrations ne sont pas annulées. C'est pourquoi chacune doit rester compatible avec la version précédente du code.

## Sauvegarder et restaurer

Les commandes de cette section et de la suivante se lancent sur le serveur, depuis `/srv/gaffelo/docker/prod`.

```bash
docker compose exec -T db pg_dump -U gaffelo -Fc gaffelo > gaffelo-$(date +%F).dump
```

À planifier chaque jour, avec une copie hors du serveur conservée 30 jours.

La restauration **remplace les données actuelles** :

```bash
docker compose stop web worker
docker compose exec -T db pg_restore -U gaffelo --clean --if-exists -d gaffelo < gaffelo-2027-01-15.dump
docker compose start web worker
```

Essayer une restauration avant l'ouverture, puis chaque trimestre.

## Surveiller

```bash
docker compose ps
docker compose logs -f --tail 100 web worker
```

Ne jamais lancer `docker compose down -v` en production : cette commande supprime la base.
