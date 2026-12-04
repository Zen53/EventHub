# Notes de version – Sprint 2

Du 23/11/2026 au 04/12/2026 · branche `development`

## Nouveautés

### Gérer son compte
- **Modifier son profil** : prénom, nom, email et téléphone, depuis la page Profil. Un email déjà utilisé est refusé avec un message clair.
- **Changer son mot de passe** depuis le profil. Les autres appareils sont déconnectés après le changement.
- **Mot de passe oublié** : un lien sur l'écran de connexion envoie un email de réinitialisation. Le lien expire au bout d'un certain temps et ne sert qu'une fois.
- **Supprimer son compte**, après confirmation du mot de passe. La suppression est refusée tant que l'utilisateur organise des événements à venir.

### Découvrir les événements
- **Catalogue** des événements à venir, page par page, avec la date, l'heure et la ville.
- **Fiche d'un événement** : description, date, heure et lieu. L'heure s'affiche dans le fuseau horaire du visiteur.

### Organiser des événements
- **Créer un événement** depuis le lien « Créer un événement » de la navigation : titre, type, description, image, dates et lieu. Les dates sont saisies en heure locale.
- **Mes événements** : la liste des événements que l'on organise, avec un raccourci vers la création.
- La navigation **met en évidence la page en cours**.

## Pour l'équipe technique

- Tout le projet se lance avec `docker compose up --build`. Les emails envoyés en développement sont visibles sur http://localhost:8052 (Mailpit).
- Nouveaux endpoints :
  - `PATCH /me`, `PATCH /me/password`, `DELETE /me` ;
  - `POST /auth/forgot-password`, `POST /auth/reset-password` ;
  - `GET /events`, `GET /events/{id}`, `POST /events`.
- Le dépôt est un workspace pnpm : un seul `pnpm install` à la racine.

## Pas encore disponible

- Le bandeau « Annulé » sur la fiche d'un événement annulé, et une page dédiée « Événement introuvable » (EV-38, en cours).
- La billetterie, la modification et la suppression d'un événement : Sprint 3.
