# Compte rendu de Sprint 1 – EventHub

Rempli par : Enzo (Scrum Master) · Date de rédaction : 23/11/2026

## 1. Informations générales

| Élément | Valeur |
| --- | --- |
| Sprint | Sprint 1 |
| Dates | 13/11/2026 → 20/11/2026 |
| Équipe | Yoann (Dev Back), Elias (Dev Front), Florentin (Dev Front), Dalyll (Product Owner), Enzo (Scrum Master) |

## 2. Objectif du sprint (Sprint Goal)

**Objectif :** permettre à un utilisateur de créer un compte, de se connecter, de garder sa session ouverte, de se déconnecter et de consulter son profil, de l'écran jusqu'à l'API.

**Objectif atteint :** oui

**Justification :** les 5 stories terminées (inscription, connexion, maintien de la session, déconnexion et consultation du profil) et leurs sous-tâches [Back] et [Front] couvrent l'objectif. 23 tickets sur 88 sont terminés ; le reste constitue le backlog des prochains sprints.

## 3. Périmètre prévu vs livré

| Ticket Jira | User story | Epic | Points | Statut | Commentaire |
| --- | --- | --- | --- | --- | --- |
| EV-11 | Inscription | EV-8 Authentification | 5 | Terminé | Sous-tâches : modèle User avec mot de passe haché, `POST /auth/register` (Back) ; écran d'inscription, branchement de l'API (Front) |
| EV-12 | Connexion | EV-8 Authentification | 5 | Terminé | |
| EV-13 | Maintien de la session | EV-8 Authentification | 3 | Terminé | |
| EV-14 | Déconnexion | EV-8 Authentification | 2 | Terminé | |
| EV-28 | Consulter mon profil | EV-2 Gestion du profil utilisateur | 2 | Terminé | |

## 4. Vélocité

| Indicateur | Valeur |
| --- | --- |
| Points engagés au planning | 17 (identiques aux points terminés) |
| Points terminés (vélocité du sprint) | 17 (5 stories terminées, 23 tickets avec les sous-tâches) |
| Prévisibilité (points livrés ÷ points engagés) | 100 % |
| Points reportés au sprint suivant | 0 (aucun ticket en cours en fin de sprint) |
| Nombre de stories terminées / engagées | 5 / 5 |

![Burndown du sprint 1](burndown-sprint-1.svg)

Les sous-tâches ont avancé tout au long du sprint, mais les stories n'ont été passées à « Terminé » que le 20/11, d'où un burndown plat jusqu'au dernier jour. La vélocité mesurée (17 points) sert de capacité pour le Sprint 2.

## 5. Coordination Front/Back

**Dépendances rencontrées :** aucune dépendance bloquante n'a été rencontrée entre le Front et le Back pendant ce premier sprint. Le Back a été livré dès le 14/11 ; le Front s'est branché sur l'API le 20/11.

![PR fusionnées par jour pendant le sprint 1](pr-par-jour-sprint-1.svg)

**Blocages et tickets d'écart créés :** aucun blocage ; un ticket d'écart, EV-87. Un champ inconnu dans une requête renvoyait une erreur sans `field` : le Front ne pouvait pas la rattacher à un champ, contrairement au contrat d'API. Corrigé le lendemain (PR #9).

**Revues de code :** 23 PR fusionnées, aucune avec une revue GitHub, donc aucune revue croisée Front/Back.

**État du contrat d'API :** documentation OpenAPI générée automatiquement à partir du code de l'API (décorateur `@ApiEndpoint`, schémas Zod partagés dans `@eventhub/schemas`), consultable en local via Swagger UI (`/docs`) et en JSON (`/docs-json`), non exposée en production. Les codes d'erreur viennent d'un catalogue partagé (`errorCatalog`) et les réponses sont validées à l'exécution. Endpoints couverts : `POST /auth/register` (EV-16), consultation du profil (EV-28), refresh et logout.

## 6. Démonstration (Sprint Review)

- **Parcours démontré :** inscription → connexion → maintien de la session → déconnexion, et consultation du profil.
- **Environnement :** démonstration en visioconférence sur Glowbl.
- **Retours du PO (Dalyll) :** démonstration validée, toutes les stories ont été acceptées.
- **Stories acceptées par le PO :** les 5 stories (EV-11, EV-12, EV-13, EV-14, EV-28).
- **Stories refusées ou à reprendre, et pourquoi :** aucune.

## 7. Qualité et Definition of Done

- Definition of Done respectée sur les 5 stories terminées ; elle est écrite dans chaque ticket Jira.
- Critères de la DoD non respectés : aucun.

## 8. Rétrospective

| Ce qui a bien fonctionné | Ce qui a coincé | Idées d'amélioration |
| --- | --- | --- |
| Backlog structuré en epics, stories et sous-tâches [Back] / [Front] | Planification du sprint à renforcer : périmètre, estimations et objectif à cadrer avant le démarrage | Sprint Planning formel : objectif de sprint écrit, stories estimées en story points en équipe Front/Back et choisies selon la vélocité du Sprint 1 |
| Démonstration validée par le PO : 5 stories sur 5 acceptées, 17 points livrés | Tickets non assignés : suivi des contributions difficile | Assigner chaque ticket à son réalisateur dès la prise en charge |

**Actions décidées pour le Sprint 2 :**

| N° | Action | Responsable | Ticket Jira | Échéance | Statut |
| --- | --- | --- | --- | --- | --- |
| 1 | Tenir un Sprint Planning avant le Sprint 2 : objectif de sprint écrit dans Jira, stories engagées selon la vélocité du Sprint 1 | Enzo (SM) avec Dalyll (PO) | Sans ticket | Immédiate | À faire |
| 2 | Estimer en story points toutes les stories du Sprint 2 en planning poker | Yoann, Elias et Florentin, animé par Enzo | Sans ticket | Immédiate | À faire |
| 3 | Assigner chaque ticket à son réalisateur dès sa prise en charge ; vérifier au daily | Toute l'équipe, contrôle par Enzo | Sans ticket | Immédiate | À faire |

**Suivi des actions du sprint précédent :** non applicable (premier sprint).

## 9. Prévision du Sprint 2

- **Objectif proposé :** un utilisateur gère son profil, un organisateur crée un événement, et tout le monde peut le trouver dans le catalogue et consulter sa fiche.
- **Capacité estimée (basée sur la vélocité du Sprint 1) :** 17 points.
- **Stories envisagées (EV Sprint 2, 8 tickets) :** EV-29 Modifier mes informations, EV-30 Changer mon mot de passe, EV-70 Mot de passe oublié, EV-80 Supprimer mon compte, EV-60 Lister les évènements, EV-38 Consulter un évènement, EV-88 Créer un évènement, EV-89 Voir mes évènements.
- **Risques identifiés :** les 8 stories restent à estimer en story points pour une capacité de 17 points ; environ 65 tickets restent à faire sur 88, donc tout ne sera pas réalisable.
- **Points à valider avec le PO :** ordre de priorité des 8 stories du sprint.

## 10. Pièces jointes et traces

- [Burndown du sprint 1](burndown-sprint-1.svg)
- [PR fusionnées par jour pendant le sprint 1](pr-par-jour-sprint-1.svg)
