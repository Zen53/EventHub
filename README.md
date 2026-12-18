# EventHub

EventHub est une plateforme de billetterie d'événements. Les visiteurs y découvrent les concerts, pièces de théâtre, compétitions sportives, conférences et festivals à venir ; les organisateurs y publient leurs événements et en gèrent les places.

## Ce que l'on peut faire

**Aujourd'hui**

- Parcourir le catalogue des événements à venir, page par page, avec leur date, leur heure et leur ville.
- Ouvrir la fiche d'un événement : description, date, heure et lieu.
- Créer un compte, se connecter et se déconnecter.
- Consulter son profil.

**À venir**

- Publier, modifier et annuler un événement en tant qu'organisateur.
- Proposer plusieurs catégories de billets, avec une capacité par catégorie.
- Réserver des billets pour un événement.
- Modifier son profil, réinitialiser son mot de passe et supprimer son compte.

## Organisation du dépôt

| Dossier | Rôle |
| --- | --- |
| [`apps/web`](apps/web) | Front Next.js, servi sur le port 3000. Il relaie les appels du navigateur vers l'API. |
| [`apps/api-core`](apps/api-core) | API NestJS sur PostgreSQL (Drizzle), servie sur le port 3001, documentée en OpenAPI sur `/docs`. |
| [`packages/schemas`](packages/schemas) | Schémas Zod partagés par le front et l'API. |

## Lancer le projet avec Docker

Prérequis : Docker avec Compose. Deux fichiers Compose, chacun avec son script pnpm, qui accepte toutes les commandes de `docker compose` (`up`, `down`, `logs`, `restart`…).

Les identifiants de la base et le secret des jetons d'accès se lisent dans un `.env` à la racine, jamais commité. Compose refuse de démarrer s'il en manque un :

```bash
cp .env.example .env
```

Remplacer ensuite les valeurs de `.env`, par exemple avec `openssl rand -hex 24` pour le mot de passe et `openssl rand -base64 48` pour le secret.

### Développement : `compose.dev.yaml`

```bash
pnpm docker:dev up
```

Compose installe les dépendances du workspace dans des volumes Docker, démarre PostgreSQL et Mailpit, applique les migrations (`pnpm db:migrate`), charge les données de démo, puis lance l'API (`nest start --watch`), le front (`next dev`) et la compilation des schémas en continu. Le code est monté depuis la machine : une modification de l'API ou du front est prise en compte en quelques secondes, sans reconstruire d'image.

- Front : http://localhost:3000
- API : http://localhost:3001 (documentation OpenAPI sur http://localhost:3001/docs)
- Emails : http://localhost:8052 (Mailpit capture les emails envoyés par l'API, aucun ne part vers l'extérieur)
- Base : `localhost:5433`, avec les identifiants de `.env`, pour un client SQL ou Drizzle Studio

L'API ne surveille que ses propres sources : après une modification de `packages/schemas`, la relancer avec `pnpm docker:dev restart api`. Après un changement de dépendances, relancer `pnpm docker:dev up` réinstalle le workspace.

Pour repartir d'une base vide, et de dépendances réinstallées :

```bash
pnpm docker:dev down -v
```

### Images de production : `compose.production.yaml`

```bash
pnpm docker:prod up --build
```

Lance la même stack à partir des images de production (stage `runtime` des Dockerfiles), construites en local, avec Mailpit et les données de démo. Il utilise les mêmes ports que la stack de développement : arrêter l'une avant de lancer l'autre.

## Lancer le projet en local

Prérequis : Node 22.12 ou plus récent (24 recommandé), pnpm 12, et Docker pour PostgreSQL et Mailpit (ou un PostgreSQL local).

### 1. Installer

Le dépôt est un workspace pnpm. Depuis la racine, une seule commande installe le front, l'API et `packages/schemas`, puis construit les schémas :

```bash
pnpm install
```

### 2. Configurer l'API

```bash
cp apps/api-core/.env.example apps/api-core/.env
```

Dans `apps/api-core/.env`, renseigner `DATABASE_URL` avec l'URL de votre base PostgreSQL (celle de la stack de développement : `postgres://<POSTGRES_USER>:<POSTGRES_PASSWORD>@localhost:5433/<POSTGRES_DB>`, avec les valeurs du `.env` racine) et `JWT_ACCESS_SECRET` avec un secret d'au moins 32 caractères, par exemple généré avec :

```bash
openssl rand -base64 48
```

`SMTP_URL` et `MAIL_FROM` sont déjà réglés pour Mailpit, qui capture les emails envoyés par l'API. `WEB_URL` est l'adresse du front, vers laquelle pointent les liens envoyés par email ; en développement, elle vaut `http://localhost:3000` si elle est absente. Pour lancer seulement la base et Mailpit :

```bash
pnpm docker:dev up -d db mailpit
```

Les emails s'affichent sur http://localhost:8052.

L'API refuse de démarrer si une variable manque ou est invalide.

### 3. Créer le schéma et charger les données de démo

```bash
cd apps/api-core && pnpm db:migrate && pnpm db:seed
```

Le seed crée un organisateur de démo et une dizaine d'événements datés à partir d'aujourd'hui (dont un passé et un annulé). Il peut être relancé sans créer de doublons : il remet à jour la date, la description et le lieu des événements de démo.

Compte de démo, pour le développement local uniquement : `demo@eventhub.local` / `demo-password`.

### 4. Démarrer

Dans deux terminaux, depuis la racine :

```bash
pnpm start:api
```

```bash
pnpm start:web
```

Le front est sur http://localhost:3000 et l'API sur http://localhost:3001. Le front appelle l'API sur `http://localhost:3001` par défaut ; la variable `API_URL` permet d'en changer.

## Lancer les tests

Les tests utilisent [Vitest](https://vitest.dev) dans les trois projets. Ils n'ont besoin ni de base de données ni de serveur lancé. Depuis la racine :

```bash
pnpm test          # tous les projets
pnpm test:web      # le front seul
pnpm test:api      # l'API seule
pnpm test:schemas  # les schémas seuls
```

Pour relancer les tests à chaque modification, depuis le dossier d'un projet :

```bash
cd apps/web && pnpm test:watch
```

### Tests du front

Les tests du front tournent dans un DOM simulé (jsdom), avec [Testing Library](https://testing-library.com/docs/react-testing-library/intro). Un test se place à côté du fichier qu'il teste et se nomme `*.spec.ts` ou `*.spec.tsx`, comme [`lib/dates.spec.ts`](apps/web/lib/dates.spec.ts).

Les helpers de [`apps/web/test/`](apps/web/test) évitent de dépendre de l'API et de Next :

| Helper | Rôle |
| --- | --- |
| `mockFetch({ "GET /me": jsonResponse(user) })` | Remplace `fetch` par une fausse API pour le test en cours. Un appel non prévu fait échouer le test. |
| `router`, `setNavigation({ pathname, searchParams })` | `next/navigation` est simulé dans tous les tests : on fixe l'URL vue par les hooks et on vérifie les appels du routeur (`expect(router.push).toHaveBeenCalledWith("/profil")`). |
| `withTimeZone("America/New_York")` | Change le fuseau horaire pour les tests d'un `describe`. |

Les tests tournent en Europe/Paris par défaut, pour que les dates donnent le même résultat sur toutes les machines et en CI (qui tourne en UTC). Un test qui dépend du fuseau le fixe lui-même avec `withTimeZone()`.

### Tests d'intégration de l'API

Les tests d'intégration envoient de vraies requêtes HTTP à l'API complète (guards, validation, erreurs, cookies) branchée sur une vraie base Postgres. Ils demandent Docker, et pas de base lancée à la main :

```bash
pnpm test:e2e:api
```

[Testcontainers](https://node.testcontainers.org/modules/postgresql/) démarre un conteneur `postgres:17-alpine` au début de la suite, y applique les migrations Drizzle, puis l'arrête à la fin. La base du `.env` n'est jamais touchée.

Un test se place dans [`apps/api-core/test/`](apps/api-core/test) et se nomme `*.e2e-spec.ts`. Les fichiers tournent un par un, et les helpers du dossier en couvrent deux familles :

- **l'application** : la démarrer avec la même configuration que `main.ts`, et vider toutes les tables entre deux tests ;
- **les utilisateurs** : construire un corps d'inscription, ou créer un compte connecté avec son access token et son cookie de refresh token.

Les mails ne sont pas encore couverts : un test qui en envoie un échouera faute de serveur SMTP.

## Vérifier le code

Depuis la racine :

```bash
pnpm lint && pnpm typecheck && pnpm format:check
```

Chaque commande tourne sur tous les projets du workspace. Les variantes `:api`, `:web` et `:schemas` (`pnpm lint:web`, `pnpm typecheck:api`…) ciblent un seul projet.
