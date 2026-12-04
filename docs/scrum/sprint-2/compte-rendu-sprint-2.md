# Compte rendu de Sprint 2 – EventHub

Rempli par : Enzo (Scrum Master) · Date de rédaction : 04/12/2026

## 1. Informations générales

| Élément | Valeur |
| --- | --- |
| Sprint | Sprint 2 |
| Dates | 23/11/2026 → 30/11/2026 |
| Équipe | Yoann (Dev Back), Elias (Dev Front), Florentin (Dev Front), Dalyll (Product Owner), Enzo (Scrum Master) |

## 2. Objectif du sprint (Sprint Goal)

**Objectif :** un utilisateur gère son profil, un organisateur crée un événement, et tout le monde peut le trouver dans le catalogue et consulter sa fiche.

**Objectif atteint :** en partie

**Justification :** la gestion du profil, la création d'un événement, « Mes événements » et le catalogue sont livrés. La fiche d'un événement s'affiche, mais la story EV-38 n'est pas terminée : il manque le bandeau « Annulé » et la page « Événement introuvable ». Elle est reportée au Sprint 3. 7 stories sur 8 sont terminées, soit 45 tickets avec les sous-tâches.

## 3. Périmètre prévu vs livré

| Ticket Jira | User story | Epic | Points | Statut | Commentaire |
| --- | --- | --- | --- | --- | --- |
| EV-29 | Modifier mes informations | EV-2 Gestion du profil utilisateur | 3 | Terminé | |
| EV-30 | Changer mon mot de passe | EV-2 Gestion du profil utilisateur | 2 | Terminé | Toutes les sessions sont invalidées après le changement |
| EV-70 | Mot de passe oublié | EV-8 Authentification | 5 | Terminé | Envoi d'emails, avec Mailpit en développement |
| EV-80 | Supprimer mon compte | EV-2 Gestion du profil utilisateur | 3 | Terminé | Refusé si l'utilisateur organise des événements à venir |
| EV-60 | Lister les évènements | EV-1 Catalogue des évènements | 3 | Terminé | |
| EV-38 | Consulter un évènement | EV-1 Catalogue des évènements | 2 | Reporté | Restent le bandeau « Annulé » (EV-91) et la page « Événement introuvable » (EV-92) |
| EV-88 | Créer un évènement | EV-4 Gestion des évènements (organisateur) | 8 | Terminé | Terminée le 04/12, après la fin prévue |
| EV-89 | Voir mes évènements | EV-4 Gestion des évènements (organisateur) | 2 | Terminé | |

## 4. Vélocité

| Indicateur | Valeur |
| --- | --- |
| Points engagés au planning | 28 (choix assumé au planning, au-delà de la capacité de 17 points) |
| Points terminés (vélocité du sprint) | 26 (7 stories terminées, 45 tickets avec les sous-tâches) |
| Prévisibilité (points livrés ÷ points engagés) | 93 % |
| Points reportés au sprint suivant | 2 (EV-38) |
| Nombre de stories terminées / engagées | 7 / 8 |

![Burndown du sprint 2](burndown-sprint-2.svg)

EV-88 (8 points) a été terminée le 04/12, après la fin prévue, les autres stories ayant été traitées en priorité ; elle est comptée dans la vélocité du Sprint 2. La vélocité passe de 17 à 26 points ; la moyenne des deux sprints sert de capacité pour le Sprint 3.

## 5. Coordination Front/Back

**Dépendances rencontrées :** aucune dépendance bloquante n'a été rencontrée entre le Front et le Back. Chaque story part du schéma partagé [Pack], puis de l'API [Back], puis de l'écran [Front].

![PR fusionnées par jour pendant le sprint 2](pr-par-jour-sprint-2.svg)

**Blocages et tickets d'écart créés :** aucun blocage ; deux écarts relevés et corrigés avant la fusion de la création d'un événement (PR #58) :
- la fiche d'un événement affichait l'heure en UTC (19h00 à Paris s'affichait « 18:00 ») ; elle est maintenant affichée dans le fuseau du navigateur ;
- un double clic sur « Publier » pouvait créer l'événement en double.

**Revues de code :** 36 PR fusionnées (10 Back, 14 Front, 12 transversales). Les relectures se font à l'oral ou sur Discord, sans trace de revue sur GitHub.

**État du contrat d'API :** les contrats sont écrits dans [`docs/contrat-user.md`](../../contrat-user.md) et [`docs/contrat-event.md`](../../contrat-event.md), et la documentation OpenAPI reste générée depuis le code (`/docs`). Endpoints ajoutés : `PATCH /me`, `PATCH /me/password`, `DELETE /me`, `POST /auth/forgot-password`, `POST /auth/reset-password`, `GET /events` (pagination, filtre `user_id`), `GET /events/{id}` et `POST /events`.

## 6. Démonstration (Sprint Review)

- **Parcours démontré :** catalogue → fiche d'un événement → connexion → modification du profil et du mot de passe → mot de passe oublié (email reçu dans Mailpit) → création d'un événement → Mes événements → suppression du compte.
- **Environnement :** démonstration en visioconférence sur Glowbl.
- **Retours du PO (Dalyll) :** démonstration validée, les 7 stories terminées ont été acceptées.
- **Stories acceptées par le PO :** les 7 stories (EV-29, EV-30, EV-60, EV-70, EV-80, EV-88, EV-89).
- **Stories refusées ou à reprendre, et pourquoi :** aucune ; EV-38 est reportée au Sprint 3.

## 7. Qualité et Definition of Done

- Definition of Done respectée sur les 7 stories terminées ; elle est écrite dans chaque ticket Jira.
- Critères de la DoD non respectés : le Front n'a pas de tests automatisés, ses fonctionnalités ont été testées à la main.

## 8. Rétrospective

| Ce qui a bien fonctionné | Ce qui a coincé | Idées d'amélioration |
| --- | --- | --- |
| 26 points livrés sur 28, contre 17 au Sprint 1 | EV-88 livrée après la fin prévue du sprint | Saisir les estimations dans Jira avant de démarrer le sprint |
| Tickets assignés à leur réalisateur | EV-38 non terminée | Reporter EV-38 au Sprint 3 |
| Projet lancé en une commande avec Docker | Pas de tests automatisés côté Front | Mettre en place les tests automatisés et les inclure dans la Definition of Done |

**Actions décidées pour le Sprint 3 :**

| N° | Action | Responsable | Ticket Jira | Échéance | Statut |
| --- | --- | --- | --- | --- | --- |
| 1 | Réaliser l'epic des tests automatisés en priorité ; à partir du Sprint 3, chaque ticket est livré avec ses tests | Toute l'équipe, suivi par Enzo | EV-127 | Sprint 3 | À faire |
| 2 | Saisir les story points dans Jira avant de démarrer le sprint | Enzo (SM) avec l'équipe | Sans ticket | Sprint Planning du Sprint 3 | À faire |

**Suivi des actions du sprint précédent :**

| N° | Action du Sprint 1 | Statut |
| --- | --- | --- |
| 1 | Tenir un Sprint Planning avec un objectif de sprint écrit dans Jira | Fait |
| 2 | Estimer en story points toutes les stories du Sprint 2 en planning poker | Fait |
| 3 | Assigner chaque ticket à son réalisateur dès sa prise en charge | Fait (38 sous-tâches sur 40 assignées) |

## 9. Prévision du Sprint 3

- **Objectif proposé :** un organisateur retrouve ses événements et peut les modifier ou les supprimer.
- **Capacité estimée (moyenne des vélocités des Sprints 1 et 2) :** environ 21 points.
- **Stories envisagées :** l'epic EV-127 Tests automatisés en priorité, puis EV-38 Consulter un évènement (reportée), EV-49 Modifier mes évènements, EV-50 Supprimer mes évènements, EV-46 Voir catalogue de mes évènements créés, EV-42 Consulter les informations de l'évènement, EV-39 Filtrer le catalogue et EV-52 Définir combien de places maximum pour l'évènement.
- **Risques identifiés :** les stories du Sprint 3 et celles de l'epic des tests restent à estimer avant le démarrage.
- **Points à valider avec le PO :** priorité donnée à l'epic des tests avant les stories fonctionnelles.

## 10. Pièces jointes et traces

- [Burndown du sprint 2](burndown-sprint-2.svg)
- [PR fusionnées par jour pendant le sprint 2](pr-par-jour-sprint-2.svg)
