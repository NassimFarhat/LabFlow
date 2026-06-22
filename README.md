# LabFlow

Application web de **gestion de laboratoire universitaire** — module **GLID** (Angular + API REST).

> **Conformité énoncé :** [README_ENONCE_GLID.md](./README_ENONCE_GLID.md)  
> **Firebase Hosting :** [DEPLOIEMENT_FIREBASE.md](./DEPLOIEMENT_FIREBASE.md)

---

## Démarrage rapide

**Prérequis :** Docker Desktop démarré.

```powershell
Set-ExecutionPolicy -Scope Process Bypass
.\start-labflow.ps1
```

| Service | URL |
|---------|-----|
| Application | http://localhost:4200 |
| API | http://localhost:3000/api |
| Swagger | http://localhost:3000/api/docs |

**Arrêt :** `.\stop-labflow.ps1`

### Comptes de test

| Rôle | Email | Mot de passe |
|------|-------|--------------|
| Admin | `admin@iit.tn` | `LabFlow@2026` |
| Utilisateur | `nassim.farhat@iit.tn` | `User@2026` |

---

## Architecture

```text
Angular 22 (labflow-web)  →  NestJS 11 (labflow-api)  →  PostgreSQL 17
         :4200                        :3000                      :5433
```

Relation métier centrale (GLID) :

```text
Membre ──1:N──▶ Réservation ◀──N:1── Équipement
```

---

## Structure du dépôt

```text
LabFlow/
├── README_ENONCE_GLID.md Réponses au PDF énoncé GLID
├── DEPLOIEMENT_FIREBASE.md Guide déploiement frontend Firebase
├── firebase.json           Config Firebase Hosting (SPA)
├── .firebaserc.example     Modèle ID projet Firebase
├── docker-compose.yml    Orchestration Docker
├── start-labflow.ps1     Démarrage
├── stop-labflow.ps1      Arrêt
├── .env.example          Variables d'environnement
├── labflow-api/          Backend NestJS
└── labflow-web/          Frontend Angular
```

---

## Conformité GLID (résumé)

| Exigence | Implémentation |
|----------|----------------|
| Framework Angular | Angular 22, modules lazy-loaded |
| Consommation API REST | `HttpClient` + services typés |
| Authentification | JWT + guards + intercepteur |
| Formulaires | Reactive Forms + validation |
| Relation entre entités | Réservation = Membre + Équipement |
| Déploiement | Docker Compose (3 services) |
| Dashboard | KPIs + graphiques dynamiques |

---

## Développement local (optionnel)

Sans Docker, installer Node.js 20+ puis :

```powershell
# Backend
cd labflow-api
npm ci && npm run start:dev

# Frontend (autre terminal)
cd labflow-web
npm ci && npm start
```

Copier `.env.example` vers `.env` à la racine et dans `labflow-api/` si nécessaire.

---

## Auteur

Projet réalisé dans le cadre du module **GLID** — Développement Front-End Angular (iit).
