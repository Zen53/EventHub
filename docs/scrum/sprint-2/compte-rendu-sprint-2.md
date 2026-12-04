# Compte rendu de Sprint 2 – EventHub

Rempli par : Enzo (Scrum Master) · Date de rédaction : 04/12/2026 · **Brouillon**

> Les chiffres viennent de Jira (export du 04/12/2026) et de l'historique Git.
> Les passages marqués **À compléter** dépendent de la Sprint Review et de la rétrospective. Le sprint est encore ouvert dans Jira au moment de la rédaction.

## 1. Informations générales

| Élément | Valeur |
| --- | --- |
| Sprint | Sprint 2 (23/11/2026 → 30/11/2026 prévu ; encore ouvert dans Jira le 04/12/2026) |
| Équipe | Yoann (Dev Back), Elias (Dev Back et Front), Florentin (Dev Front), Dalyll (Product Owner), Enzo (Scrum Master, a aussi pris des tickets de développement) |

## 2. Objectif du sprint (Sprint Goal)

**Objectif (écrit dans Jira) :** un utilisateur gère son profil, un organisateur crée un événement, et tout le monde peut le trouver dans le catalogue et consulter sa fiche.

**Objectif atteint :** en grande partie (à confirmer avec le PO).

**Justification :**
- Gestion du profil (modifier ses informations, changer son mot de passe, mot de passe oublié, supprimer son compte) : terminée.
- Création d'un événement et « Mes événements » : terminés.
- Catalogue : terminé.
- Fiche d'un événement : la page existe et s'affiche, mais la story EV-38 reste **en cours**. Il manque le bandeau « Annulé » (EV-91) et la page « Événement introuvable » (EV-92).
- 7 stories sur 8 sont terminées, soit 26 points sur 28.

## 3. Périmètre prévu vs livré

| Ticket Jira | User story | Epic | Points | Statut | Commentaire |
| --- | --- | --- | --- | --- | --- |
| EV-29 | Modifier mes informations | EV-2 Gestion du profil utilisateur | 3 | Terminé | `PATCH /me`, avec le schéma partagé `updateMeBodySchema` et le mode édition du profil. Terminé le 27/11. |
| EV-30 | Changer mon mot de passe | EV-2 Gestion du profil utilisateur | 2 | Terminé | `PATCH /me/password` ; toutes les sessions sont invalidées après le changement. Terminé le 25/11. |
| EV-70 | Mot de passe oublié | EV-8 Authentification | 5 | Terminé | Envoi d'emails (Mailpit en développement), jeton de réinitialisation haché et à durée limitée, limite de débit. Terminé le 26/11. |
| EV-80 | Supprimer mon compte | EV-2 Gestion du profil utilisateur | 3 | Terminé | `DELETE /me` avec mot de passe ; suppression refusée si l'utilisateur organise des événements à venir ; anonymisation. Terminé le 27/11. |
| EV-60 | Lister les évènements | EV-1 Catalogue des évènements | 3 | Terminé | `GET /events` paginé, écran Catalogue avec cartes. Terminé le 24/11. |
| EV-38 | Consulter un évènement | EV-1 Catalogue des évènements | 2 | **En cours** | `GET /events/{id}` et la page de détail sont faits. Restent EV-91 (bandeau « Annulé ») et EV-92 (page « Événement introuvable »). |
| EV-88 | Créer un évènement | EV-4 Gestion des évènements (organisateur) | 8 | Terminé | `POST /events`, puis la page `/evenements/nouveau` (dates saisies en heure locale et envoyées en UTC) et le lien dans la navigation (EV-100, EV-101). Terminé le 04/12, après la fin prévue. |
| EV-89 | Voir mes évènements | EV-4 Gestion des évènements (organisateur) | 2 | Terminé | Filtre `user_id` sur `GET /events` et page `/mes-evenements`. Terminé le 26/11. |

## 4. Vélocité

| Indicateur | Valeur |
| --- | --- |
| Capacité prévue (vélocité du Sprint 1) | 17 points |
| Points engagés au planning | 28 (8 stories, estimées le 23/11) |
| Points terminés (vélocité du sprint) | 26 (7 stories terminées ; 45 tickets avec les 38 sous-tâches terminées sur 40) |
| Points terminés à la date de fin prévue (30/11) | 18 |
| Points reportés au sprint suivant | 2 (EV-38), si la story n'est pas terminée avant la clôture |
| Nombre de stories terminées / engagées | 7 / 8 |
| Périmètre ajouté ou retiré en cours de sprint | aucun |

**Évolution :** 17 points au Sprint 1, puis 26 au Sprint 2.

**Burndown :**

![Burndown du sprint 2](burndown-sprint-2.svg)

**Lecture du burndown :**
- Du 23 au 27/11, l'avancement est plus rapide que la ligne idéale : 18 points livrés en 5 jours.
- Du 27/11 au 03/12, les 10 points restants (EV-88 et EV-38) ne bougent plus pendant 7 jours.
- Le 04/12, EV-88 (8 points) est terminé.

**Points d'attention sur les données Jira :**
- Les story points ont été saisis le 23/11, **après le démarrage du sprint**. Le rapport de vélocité de Jira peut donc afficher un engagement de 0 point au lieu de 28.
- L'epic EV-8 « Authentification » est rangée dans les sprints 1 et 2 et apparaît comme « non terminée » dans les deux, alors que ses stories sont faites.

## 5. Coordination Front/Back

**Dépendances rencontrées :**
- Chaque story a été découpée en sous-tâches [Pack] (schémas partagés `@eventhub/schemas`), [Back] et [Front]. Le schéma partagé est livré en premier, puis l'API, puis l'écran.
- Pour la création d'un événement, l'API (`POST /events`) était prête le 24/11. La partie Front (EV-100, EV-101) a été livrée le 04/12. **À compléter :** la raison de l'attente entre le 27/11 et le 03/12.

**Blocages et écarts relevés :**
- La fiche d'un événement formatait la date côté serveur, en UTC : 19h00 à Paris s'affichait « 18:00 ». C'est corrigé dans EV-100 (PR #58), avec un affichage dans le fuseau du navigateur.
- Un double clic sur « Publier » pouvait créer l'événement en double. C'est corrigé avant la fusion (PR #58).
- La PR #59 (EV-101), empilée sur #58, a été fusionnée dans la branche d'EV-100 au lieu de `development`. C'est rattrapé par la PR #60.

**État du contrat d'API :**
- Les contrats sont écrits dans [`docs/contrat-user.md`](../../contrat-user.md) et [`docs/contrat-event.md`](../../contrat-event.md).
- L'OpenAPI est toujours générée depuis le code (`/docs`).
- Endpoints ajoutés au Sprint 2 : `PATCH /me`, `PATCH /me/password`, `DELETE /me`, `POST /auth/forgot-password`, `POST /auth/reset-password`, `GET /events` (pagination, filtre `user_id`), `GET /events/{id}` et `POST /events`.
- La billetterie est hors contrat jusqu'au Sprint 3.

**Outillage :**
- Le projet se lance en entier avec `docker compose up --build` : PostgreSQL, Mailpit, migrations, données de démo, API et front.
- La CI vérifie chaque PR : lint, typecheck, formatage, tests des schémas et tests de l'API.

## 6. Démonstration (Sprint Review)

- **Parcours proposé :**
  1. Catalogue, puis fiche d'un événement.
  2. Connexion, puis modification du profil et changement du mot de passe.
  3. Mot de passe oublié, avec l'email reçu dans Mailpit.
  4. Création d'un événement, puis la fiche et « Mes événements ».
  5. Suppression du compte, refusée s'il reste des événements à venir.
- **Environnement :** **À compléter**
- **Retours du PO (Dalyll) :** **À compléter**
- **Stories acceptées par le PO :** **À compléter**
- **Stories refusées ou à reprendre, et pourquoi :** **À compléter**. EV-38 n'est pas terminée : reprendre EV-91 et EV-92, ou reporter la story au Sprint 3.

## 7. Qualité et Definition of Done

- **Definition of Done respectée sur les stories terminées :** **À compléter** (vérifier chaque ticket Jira).
- **Tests automatisés :**
  - Les schémas partagés et l'API ont des tests unitaires, lancés par la CI.
  - Le front n'a encore aucun test automatisé ; les fonctionnalités Front ont été testées à la main.
  - Une epic « [Qualité] Tests automatisés sur tout le projet » est créée pour le Sprint 3.
- **Critères de la DoD non respectés :** **À compléter**

## 8. Rétrospective

| Ce qui a bien fonctionné | Ce qui a coincé | Idées d'amélioration |
| --- | --- | --- |
| **À compléter avec l'équipe** | **À compléter avec l'équipe** | **À compléter avec l'équipe** |

**Pistes à discuter, tirées des données :**
- **Estimation après le démarrage :** les points ont été saisis le jour même, après l'ouverture du sprint. Il faut estimer avant de démarrer.
- **Engagement supérieur à la capacité :** 28 points engagés pour une capacité de 17. L'équipe en a livré 26, mais la vélocité réelle reste à confirmer sur le Sprint 3.
- **Plateau de 7 jours** sur la création d'un événement : est-ce un problème de disponibilité, une dépendance ou une story trop grosse (8 points) ?
- **Epics rangées dans les sprints :** elles faussent les rapports Jira (EV-8).

**Suivi des actions du Sprint 1 :**

| N° | Action | Statut | Constat |
| --- | --- | --- | --- |
| 1 | Sprint Planning avant le Sprint 2, objectif écrit dans Jira | Fait | L'objectif est écrit dans le sprint Jira. Les stories ont été engagées au-delà de la vélocité du Sprint 1 (28 points pour 17). |
| 2 | Estimer toutes les stories en story points | Fait, en partie | Les 8 stories sont estimées (28 points), mais la saisie a eu lieu après le démarrage du sprint. |
| 3 | Assigner chaque ticket à son réalisateur | Fait | 38 sous-tâches sur 40 sont assignées (contre 16 sur 18 au Sprint 1). Seules EV-91 et EV-92, pas commencées, ne le sont pas. |

**Actions décidées pour le Sprint 3 :** **À compléter en rétrospective.**

## 9. Prévision du Sprint 3

- **Objectif (écrit dans Jira) :** un organisateur retrouve ses événements et peut les modifier ou les supprimer.
- **Capacité estimée :** entre 17 et 26 points (vélocités des Sprints 1 et 2), soit environ 21 en moyenne.
- **Stories envisagées (EV Sprint 3) :** EV-39 Filtrer le catalogue, EV-42 Consulter les informations de l'évènement, EV-46 Voir catalogue de mes évènements créés, EV-49 Modifier mes évènements, EV-50 Supprimer mes évènements, EV-52 Définir combien de places maximum pour l'évènement.
- **Stories qui s'ajoutent :**
  - EV-38, si elle est reportée ;
  - les stories de l'epic « [Qualité] Tests automatisés sur tout le projet ».
- **Changement de Definition of Done :** à partir du Sprint 3, chaque ticket est livré avec ses tests automatisés, et la CI doit être verte.
- **Risques identifiés :**
  - les stories du Sprint 3 ne sont pas encore estimées ;
  - l'epic des tests ajoute une charge importante ;
  - la billetterie (EV-52) change le contrat Event.
- **Points à valider avec le PO :** l'ordre de priorité entre les nouvelles fonctionnalités et l'epic des tests, et le report d'EV-38.

## 10. Pièces jointes et traces

- [Burndown du sprint 2](burndown-sprint-2.svg), recalculé à partir des tickets Jira.
- [Notes de version du sprint 2](notes-de-version-sprint-2.md).
- PR fusionnées pendant le sprint : #24 à #60 sur `Zen53/EventHub`.
