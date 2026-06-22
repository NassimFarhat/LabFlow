# LabFlow — Réponses à l'énoncé GLID (PDF)

> Document de conformité au fichier **« ÉNONCÉ DU PROJET_GLID.pdf »**  
> Module : *Développement d'une application Front-End avec Angular* (IIT)

Ce README répond à trois questions pour chaque point de l'énoncé :
- **Chnouma 3melna ?** — Ce qui a été réalisé
- **Kifeh ?** — Comment c'est implémenté (technique)
- **3leh ?** — Pourquoi ce choix

---

## Résumé du projet

**LabFlow** est une application de **gestion de laboratoire universitaire** :
- **Frontend Angular 22** (`labflow-web`) — cœur du module GLID
- **API REST NestJS** (`labflow-api`) — backend imposé par l'énoncé
- **PostgreSQL** — base de données
- **Docker Compose** — déploiement en un clic

**Lancer :** `.\start-labflow.ps1` → http://localhost:4200

| Rôle | Email | Mot de passe |
|------|-------|--------------|
| Admin | `admin@iit.tn` | `LabFlow@2026` |
| Utilisateur | `nassim.farhat@iit.tn` | `User@2026` |

---

## 1. Contexte général (PDF §1)

L'énoncé demande une application web basée sur une **API REST**, où Angular gère l'affichage, les dashboards et l'accès sécurisé.

| Exigence PDF | Chnouma 3melna | Kifeh | 3leh |
|--------------|----------------|-------|------|
| Application basée sur API REST | SPA Angular qui consomme une API NestJS | `HttpClient` + services dans `labflow-web/src/app/core/services/api.services.ts` | L'énoncé impose le découplage front/back ; Angular ne touche jamais la BDD directement |
| Back-end (Spring/Laravel/.NET…) | API **NestJS 11** + TypeORM + PostgreSQL | Dossier `labflow-api/`, routes sous `/api` | NestJS = Node.js/TypeScript comme Angular → même langage, typage partagé, développement plus rapide |
| Affichage et gestion des données | 7 modules : Dashboard, Membres, Catégories, Équipements, Réservations, Événements, Utilisateurs | Un module Angular lazy-loaded par fonctionnalité dans `labflow-web/src/app/features/` | Séparation claire des responsabilités, chargement à la demande |
| Tableaux de bord interactifs | Dashboard avec KPIs, courbes SVG, graphiques donut, listes récentes | `dashboard.component.ts/html` + API `GET /dashboard/summary` | Répond à l'exigence de visualisation des données |
| Interaction sécurisée avec l'API | JWT + guards + intercepteurs HTTP | `auth.service.ts`, `auth.guard.ts`, `role.guard.ts`, `auth.interceptor.ts` | Protège les routes et envoie le token sur chaque requête |

---

## 2. Objectifs pédagogiques (PDF §2)

### 2.1 Architecture Angular modulaire

| Chnouma | Kifeh | 3leh |
|---------|-------|------|
| Architecture en **modules NgModule** avec lazy loading | `app-routing.module.ts` : `loadChildren: () => import(...)` pour chaque feature | Bonne pratique Angular : code découpé, bundles plus petits, maintenance facile |
| Composants par page + dialogs pour les formulaires | Ex. `equipment.component.ts` + `equipment-form-dialog.component.ts` | Séparer liste (lecture) et formulaire (écriture) = UX claire |
| Services injectables pour la logique HTTP | `api.services.ts` : `MembersService`, `EquipmentService`, etc. | Évite de dupliquer les appels API dans chaque composant |

**Fichiers clés :**
- `labflow-web/src/app/app-routing.module.ts`
- `labflow-web/src/app/shared/shared.module.ts`
- `labflow-web/src/app/shared/material.module.ts`

---

### 2.2 Communication Front-End / Back-End (API REST)

| Chnouma | Kifeh | 3leh |
|---------|-------|------|
| Consommation REST en JSON | Tous les services utilisent `HttpClient.get/post/patch/delete` | Standard imposé par l'énoncé |
| Modèles TypeScript typés | `labflow-web/src/app/core/models/` (User, Member, Equipment, Reservation…) | Sécurité au compile-time, autocomplétion |
| Pagination et recherche | Query params `page`, `limit`, `search` côté API ; `MatPaginator` côté front | Gestion de grandes listes de données |
| Documentation API | Swagger à http://localhost:3000/api/docs | Facilite les tests et la soutenance |

---

### 2.3 Gestion des utilisateurs et des rôles (USER / ADMIN)

| Chnouma | Kifeh | 3leh |
|---------|-------|------|
| Deux rôles : **ADMIN** et **USER** | Enum `UserRole` front + back | Exigence explicite du PDF |
| Login sécurisé | `POST /auth/login` → JWT stocké dans `localStorage` | Authentification stateless, standard REST |
| Contrôle d'accès **côté Angular** | `AuthGuard` (connexion) + `RoleGuard` (admin) sur les routes | Empêche l'accès aux pages non autorisées |
| Contrôle d'accès **côté API** | `@Roles(UserRole.ADMIN)` + `RolesGuard` sur les controllers | Sécurité réelle : le front seul ne suffit pas |
| Menu adapté au rôle | `visibleNav` dans `layout.component.ts` — l'utilisateur ne voit pas Membres, Catégories, Utilisateurs | UX : pas de liens vers des pages interdites |
| Dashboard adapté au rôle | Admin = vue globale ; User = ses réservations uniquement | Données filtrées par `memberId` dans `dashboard.service.ts` |

**Exemple concret :**
- **Admin** peut approuver une réservation → bouton ✔ dans `reservations.component.html`
- **User** voit seulement ses réservations et peut les annuler

**Fichiers clés :**
- `labflow-web/src/app/core/guards/auth.guard.ts`
- `labflow-web/src/app/core/guards/role.guard.ts`
- `labflow-api/src/common/guards/roles.guard.ts`

---

### 2.4 Manipulation et affichage des données

| Chnouma | Kifeh | 3leh |
|---------|-------|------|
| **CRUD complet** sur plusieurs entités | Membres, Catégories, Équipements, Réservations, Événements, Utilisateurs | L'énoncé exige au minimum 1 CRUD ; nous en avons 6 pour un projet complet |
| Tableaux Material avec actions | `MatTable` + `MatTableDataSource` + icônes edit/delete | Interface professionnelle et responsive |
| Filtres et recherche | Barres de recherche + `mat-select` pour statut/catégorie | Trouver rapidement une donnée dans le labo |
| Toasts de confirmation | `ToastService` + `MatSnackBar` | Retour visuel après chaque action |

---

### 2.5 Dashboards interactifs

| Chnouma | Kifeh | 3leh |
|---------|-------|------|
| KPIs (cartes statistiques) | Membres, équipements, réservations, événements | Vue synthétique en un coup d'œil |
| Graphique courbe | SVG généré depuis `reservationSeries` (6 mois) | Tendance d'activité |
| Graphiques donut | Statuts réservations + état équipements | Répartition visuelle |
| Alertes et timeline | Dernières réservations + prochains événements | Pilotage opérationnel du labo |

**Fichiers clés :**
- `labflow-web/src/app/features/dashboard/dashboard.component.html`
- `labflow-api/src/dashboard/dashboard.service.ts`

---

### 2.6 Déploiement fonctionnel

| Chnouma | Kifeh | 3leh |
|---------|-------|------|
| Déploiement **Docker Compose** (3 services) | `postgres` + `api` + `web` (Nginx) | Reproductible pour le professeur : un script, pas d'installation Node manuelle |
| Script de démarrage | `start-labflow.ps1` — build, seed, healthcheck | Simplifie la démo en soutenance |
| Seed automatique | Données labo IIT (membres, matériel, réservations) | Application démo-ready dès le premier lancement |

**Fichiers clés :**
- `docker-compose.yml`
- `labflow-api/Dockerfile`
- `labflow-web/Dockerfile`
- `start-labflow.ps1`

---

## 3. Directives et contraintes techniques (PDF §3)

### 3.1 Template Angular

| Exigence PDF | Réponse |
|--------------|---------|
| Template téléchargeable ou fourni en cours | Projet généré avec **Angular CLI 22**, structure modulaire custom (pas un template e-commerce). Organisation alignée sur les bonnes pratiques vues en cours : `core/`, `shared/`, `features/`, `layout/` |

**3leh :** Structure pédagogique claire pour la soutenance — le prof retrouve les dossiers attendus.

---

### 3.2 Au moins un module CRUD complet

| Exigence PDF | Réponse |
|--------------|---------|
| CRUD sur une table BDD | **6 CRUD complets** implémentés |

| Module | Create | Read | Update | Delete | Accès |
|--------|--------|------|--------|--------|-------|
| **Membres** | ✅ | ✅ | ✅ | ✅ | Admin |
| **Catégories** | ✅ | ✅ | ✅ | ✅ | Admin |
| **Équipements** | ✅ | ✅ | ✅ | ✅ | Admin (lecture User) |
| **Réservations** | ✅ | ✅ | ✅ statut | ✅ annuler | Admin + User |
| **Événements** | ✅ | ✅ | ✅ | ✅ | Admin (lecture User) |
| **Utilisateurs** | ✅ | ✅ | ✅ | ✅ statut | Admin |

**Exemple CRUD Équipements :**
- **Create/Update :** `equipment-form-dialog.component.ts` — dialog Material
- **Read :** `equipment.component.ts` — tableau paginé
- **Delete :** bouton supprimer + `ConfirmDialogComponent`
- **API :** `equipment.controller.ts` — REST standard

---

### 3.3 Relation entre deux tables — implémentée et visualisée

C'est **l'exigence centrale** du PDF.

#### Relation imposée

```text
Membre (Member) ──1:N──▶ Réservation (Reservation) ◀──N:1── Équipement (Equipment)
                              │
                    chaque Équipement appartient à une Catégorie
```

#### Chnouma 3melna

| Couche | Implémentation |
|--------|----------------|
| **Base de données** | `reservations.member_id` + `reservations.equipment_id` (clés étrangères TypeORM) |
| **API** | `Reservation` entity avec `@ManyToOne(() => Member)` et `@ManyToOne(() => Equipment)` |
| **Angular** | Formulaire de réservation avec **2 mat-select** : choix membre + choix équipement |
| **Affichage** | Tableau réservations : colonnes « Équipement » et « Membre » côte à côte |

#### Kifeh (fichiers)

| Couche | Fichier |
|--------|---------|
| Entity BDD | `labflow-api/src/reservations/entities/reservation.entity.ts` |
| Logique métier | `labflow-api/src/reservations/reservations.service.ts` (conflits dates, stock, approbation) |
| Modèle Angular | `labflow-web/src/app/core/models/reservation.model.ts` |
| **Formulaire (visualisation PDF)** | `labflow-web/src/app/features/reservations/reservation-form-dialog.component.html` |
| Liste | `labflow-web/src/app/features/reservations/reservations.component.html` |

#### 3leh

Sans cette relation, une réservation n'a pas de sens métier : on ne « réserve » pas une date abstraite, on réserve **un matériel** **pour une personne**. C'est le cœur du cas d'usage laboratoire et la preuve directe de conformité à l'énoncé.

**À montrer en soutenance :** ouvrir le formulaire « Nouvelle réservation » et expliquer les deux listes déroulantes liées aux modèles TypeScript `Member` et `Equipment`.

---

### 3.4 Formulaires Angular obligatoires (avec ou sans modal)

| Exigence PDF | Réponse |
|--------------|---------|
| Formulaires Angular dans au moins un CRUD | **Reactive Forms** (`FormBuilder`, `Validators`) sur **tous** les CRUD |
| Avec ou sans modal | **Avec modal** (`MatDialog`) pour Create/Update ; login sans modal |

| Formulaire | Type | Fichier |
|------------|------|---------|
| Connexion | Reactive Form, page dédiée | `login.component.ts` |
| Réservation | Reactive Form + **modal** | `reservation-form-dialog.component.ts` |
| Équipement | Reactive Form + modal | `equipment-form-dialog.component.ts` |
| Membre | Reactive Form + modal | `member-form-dialog.component.ts` |
| Utilisateur | Reactive Form + modal | `user-form-dialog.component.ts` |
| Événement | Reactive Form + modal | `event-form-dialog.component.ts` |
| Catégorie | Reactive Form + modal | `category-form-dialog.component.ts` |

**Exemple validation (réservation) :**
- Champs obligatoires : équipement, membre, dates, motif
- Validateur custom : date de fin après date de début
- Messages d'erreur : `mat-error` sous chaque champ

**3leh :** Reactive Forms = logique testable dans le TypeScript, recommandé pour les formulaires complexes (CRUD).

---

## 4. Tableau de conformité global

| # | Point énoncé PDF | Statut | Preuve dans le projet |
|---|------------------|--------|------------------------|
| 1 | Application Angular + API REST | ✅ | Architecture 3 tiers, `api.services.ts` |
| 2 | Architecture modulaire Angular | ✅ | Lazy loading, `core/shared/features` |
| 3 | Consommation API REST | ✅ | `HttpClient`, services typés |
| 4 | Rôles USER / ADMIN | ✅ | Guards front + back, menu filtré |
| 5 | Manipulation des données | ✅ | 6 modules CRUD |
| 6 | Dashboards interactifs | ✅ | KPIs + graphiques SVG/donut |
| 7 | Déploiement fonctionnel | ✅ | Docker Compose + `start-labflow.ps1` |
| 8 | Au moins 1 CRUD complet | ✅ | 6 CRUD (dont Équipements, Réservations…) |
| 9 | Relation 2 tables visualisée | ✅ | Réservation = Membre + Équipement |
| 10 | Formulaires Angular (modal OK) | ✅ | Reactive Forms + MatDialog partout |

**Résultat : 10/10 points couverts.**

---

## 5. Parcours de développement (mnin bdina → win wselna)

| Étape | Action | Pourquoi |
|-------|--------|----------|
| 1 | Lecture de l'énoncé PDF | Définir le périmètre GLID |
| 2 | Choix thème « Gestion de laboratoire » | Cas métier riche : CRUD + relation + rôles |
| 3 | Backend NestJS + PostgreSQL | API REST exigée |
| 4 | Entités + relation Member–Reservation–Equipment | Exigence obligatoire PDF |
| 5 | Frontend Angular modulaire | Cœur du module |
| 6 | Auth JWT + rôles | Exigence pédagogique PDF |
| 7 | Reactive Forms + Material | Exigence formulaires + UI pro |
| 8 | Dashboard KPIs/graphiques | Exigence dashboards PDF |
| 9 | Docker + seed données IIT | Déploiement + démo |
| 10 | UI/UX + filtrage par rôle | Finition livrable |

---

## 6. Structure du dépôt

```text
LabFlow/
├── README.md                 Démarrage rapide
├── README_ENONCE_GLID.md     ← CE FICHIER (réponses au PDF)
├── docker-compose.yml        Déploiement
├── start-labflow.ps1           Lancer tout
├── labflow-api/                Backend REST
│   └── src/
│       ├── auth/               JWT
│       ├── members/            CRUD Membre
│       ├── equipment/          CRUD Équipement
│       ├── reservations/       CRUD + relation centrale
│       ├── dashboard/          KPIs API
│       └── database/seed*.ts   Données démo
└── labflow-web/                Frontend Angular
    └── src/app/
        ├── core/               Guards, intercepteurs, services
        ├── layout/             Menu + sidebar
        └── features/           Un dossier par module CRUD
```

---

## 7. Comment présenter au professeur (2 min)

1. **Contexte :** « LabFlow gère un laboratoire IIT — matériel, réservations, événements. »
2. **Architecture :** « Angular 22 consomme une API NestJS via HTTP/JSON, le tout dans Docker. »
3. **Exigence relation :** ouvrir le formulaire **Nouvelle réservation** → montrer membre + équipement.
4. **Rôles :** se connecter en User → menu réduit ; en Admin → validation des réservations.
5. **Dashboard :** KPIs et graphiques alimentés par `/dashboard/summary`.
6. **Formulaires :** montrer un `FormGroup` dans `reservation-form-dialog.component.ts`.
7. **Déploiement :** `.\start-labflow.ps1` — reproductible sans installer Node.

---

## 8. Questions fréquentes du professeur

| Question | Réponse courte |
|----------|----------------|
| *Où est la relation entre tables ?* | Formulaire réservation : 2 `mat-select` (membre + équipement). En BDD : FK `member_id`, `equipment_id`. |
| *Où sont les formulaires Angular ?* | Reactive Forms dans tous les dialogs CRUD + page login. |
| *Comment gérez-vous les rôles ?* | `RoleGuard` (routes) + `@Roles(ADMIN)` (API) + menu filtré. |
| *Pourquoi NestJS et pas Spring ?* | L'énoncé accepte tout backend REST ; NestJS + TypeScript = cohérence avec Angular. |
| *Où est le dashboard ?* | Route `/dashboard`, graphiques SVG + donuts, données API. |
| *Comment déployer ?* | Docker Compose, 3 conteneurs, script PowerShell. |

---

*Projet réalisé conformément à l'énoncé « ÉNONCÉ DU PROJET_GLID.pdf » — GLID, IIT.*
