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

## Vérifier

Depuis la racine :

```bash
pnpm test
```

```bash
pnpm lint && pnpm typecheck && pnpm format:check
```

Chaque commande tourne sur tous les projets du workspace. Les variantes `:api`, `:web` et `:schemas` (`pnpm lint:web`, `pnpm test:api`…) ciblent un seul projet.
