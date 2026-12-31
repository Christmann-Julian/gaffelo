# Gaffelo

Site qui aide les joueurs d'échecs (800 à 1600 Elo, adolescents et adultes) à ne plus refaire la même erreur. Il relit leurs vraies parties Lichess ou Chess.com, trouve l'erreur qui revient et la transforme en adversaire à vaincre. **Gaffelo** est le site, **Trompelo** la mascotte éléphant.

Équipe de deux développeurs. Documents de référence, dans `tmp/` (ignoré par git) : « Architecture technique » (statut de chaque choix, journal des décisions, questions ouvertes) et « site et marque » (maquettes et charte). Ne pas traiter un choix « Proposé » comme acquis ; si une question ouverte bloque, la poser.

## Commandes

Tout tourne dans des conteneurs donc ne jamais lancer `node`, `npm` ou `ace` directement sur la machine.

```bash
docker compose up -d --wait                      # site sur http://localhost:3333, e-mails sur :8025, base sur :8080
docker compose exec app node ace migration:run
docker compose exec app node ace db:seed        # 3 comptes de test, remis à zéro
docker compose exec app npm run format:check     # npm run format pour corriger
docker compose exec app npm run lint
docker compose exec app npm run typecheck
docker compose exec app npm test                 # npm test -- unit pour une seule suite
docker compose exec app npm install <paquet>
docker compose run --rm editor                   # ensuite : types à jour dans l'éditeur
```

Comptes de test : `admin@gaffelo.com` / `admin`, `freeuser@gaffelo.com` / `freeuser`, `subuser@gaffelo.com` / `subuser` (Premium). Jamais créés en production.

Développement dans `docker/dev/`, production dans `docker/prod/`. Garder les mêmes versions de Node et PostgreSQL dans les deux.

Guides : [développement](docs/developpement.md), [GitHub](docs/github.md), [CI](docs/ci.md), [déploiement](docs/deploiement.md). Les mettre à jour quand une commande ou un service change.

Branches : `main` (production) et `develop` (intégration). Tout passe par une branche `type/sujet` tirée de `develop` et une pull request. Commits et titres de PR au format Conventional Commits, sans portée : type en anglais, description en français. Le titre de PR se termine par le numéro du ticket, sa description suit le modèle de `docs/github.md`.

Avant de déclarer un travail terminé : format, lint, types et tests passent.

## Pile technique

AdonisJS 7, Inertia et React 19, TypeScript, Lucid sur PostgreSQL, VineJS, tests Japa. Node 24 ou plus.

- `.adonisjs/` et `database/schema.ts` sont générés mais versionnés. Ne pas les modifier à la main mais les committer. Le schéma est régénéré par `migration:run`.
- Les tests utilisent la base `gaffelo_test` (`.env.test`), créée par `docker/dev/init.sql` à la création du volume. Ne jamais les pointer vers `gaffelo`.
- Toute variable d'environnement est déclarée dans `start/env.ts` et ajoutée à `.env.example`.

## Architecture

- Contrôleur : valide, appelle un service, renvoie une page. Ni calcul ni requête complexe. JSDoc en français au-dessus de la classe et de chaque action (utilité, puis `@route GET /adresse`), aucun autre commentaire.
- React ne reçoit que des objets passés par un transformer, jamais un modèle Lucid entier.
- Les droits de chaque offre sont dans un seul fichier, `app/services/entitlements.ts`. C'est toujours le serveur qui refuse.
- Chaque partie, séance ou analyse est lue à travers son propriétaire. Connaître l'UUID ne suffit pas.
- `services/detection` et `services/gauge` : fonctions pures, sans accès à la base.
- L'application web ne lance jamais Stockfish. Le service `worker` exécute les tâches de `app/jobs` : import, analyse, e-mails, tâches planifiées (`start/scheduler.ts`). JSDoc en français comme pour les contrôleurs, avec `@queue` et `@trigger` ou `@schedule`.
- Services : JSDoc en français au-dessus de chaque fonction et classe, et des constantes ou champs à expliquer. Pas de commentaire dans le corps.
- Commandes (`commands/`) : JSDoc en français, avec `@command` (la commande complète) et `@option`.
- Tests : JSDoc en français au-dessus de chaque groupe, test et fonction d'aide, pour dire ce qui est garanti. Titres des tests en anglais.
- Changer les règles de détection : augmenter `DETECTOR_VERSION`, puis `node ace games:detect`.
- `users.role` vaut `user` ou `admin`. Il ne vient jamais d'un formulaire. L'interface d'administration n'existe pas encore.
- Cours : un fichier JSON par cours dans `content/courses`. Textes légaux : `content/legal`, changer la date `updated` à chaque modification. Textes : `resources/lang/{fr,en}`, mêmes clés dans les deux langues.
- Une migration fusionnée ne se modifie plus, on en ajoute une autre. Elle reste compatible avec la version précédente du code.
- Code en anglais, textes affichés en français et en anglais. Adresses en français, précédées de la langue : `/fr/connexion`, `/en/connexion`. Les routes se déclarent sans ce préfixe. Côté React, passer par `route=`, `urlFor` ou `localPath()`, jamais par une adresse écrite en dur.
- Les tests ne dépendent jamais d'Internet. Réponses Lichess, Chess.com et Stripe enregistrées.

## Interface

**CSS pur (décidé)** : ni framework CSS, ni préprocesseur, ni CSS-in-JS, ni kit de composants, d'échiquier ou de graphiques.

- Nommage `bloc__element--variante`. Un composant React, un fichier CSS du même nom.
- Couleurs, tailles de texte et espacements viennent de variables CSS, jamais de valeurs en dur. Pas de `style` dans le JSX, sauf une variable calculée (`--value`).
- Mobile d'abord : maquettes à 390 px, passages proposés à 640 et 1024 px.
- Une seule action principale par écran.
- Une réponse juste ou fausse a toujours une icône et un texte, jamais la couleur seule. Focus visible, `prefers-reduced-motion` respecté.

Police : Baloo 2, hébergée avec le site (pas d'appel à Google Fonts).

| Usage                     | Couleur   | Usage             | Couleur   |
| ------------------------- | --------- | ----------------- | --------- |
| Encre, texte              | `#1F1B4B` | Crème, fond       | `#FFF8E8` |
| Orange, action principale | `#FF8A4C` | Ciel des paysages | `#FFD88C` |
| Lilas, scènes de Trompelo | `#BBA8FF` | Collines          | `#A98BF0` |
| Soleil, étape en cours    | `#FFC93C` | Violet, actif     | `#6646B8` |
| Juste                     | `#1E7A5A` | Faux              | `#C22F12` |
| Case claire               | `#FFF4DC` | Case foncée       | `#B79CF5` |

## Marque et voix

- « gaffelo » en minuscules dans le logo, « Gaffelo » dans une phrase. Jamais « GaffElo » ni « GAFFELO ».
- Trompelo tutoie, en deux phrases au plus. Joueur, jamais enfantin, moqueur ou culpabilisant.
- Il se tait pendant la réflexion et ne passe jamais devant l'échiquier. Sa couronne en papier n'apparaît qu'après une victoire sur un adversaire.
- On montre et on est précis : « Regarde ce que fait ce cavalier », « 4 fourchettes manquées sur 20 parties ».

## Règles du produit

- Cinq adversaires : L'Ombre (menace non parée), La Fourche (fourchette manquée), Le Grignoteur (finale gagnante perdue), Le Brouillard (ouverture mal connue), La Distraite (pièce en prise). Un seul en cours à la fois.
- La jauge compte les parties où l'erreur apparaît, sur les 20 dernières. Vaincu à 2 ou moins.
- **Seules les vraies parties font bouger la jauge**, jamais les séances ni les puzzles.
- Pas de vies, de monnaie, de coffres, de compte à rebours, de classement, ni de message culpabilisant après une pause.
