# Déploiement Firebase Hosting — LabFlow (frontend Angular)

Guide pour héberger **uniquement le frontend** sur Firebase.  
L'API NestJS et PostgreSQL restent sur un serveur séparé (Docker, Render, Railway, VPS…).

---

## Architecture après déploiement

```text
Utilisateur
    │
    ▼
Firebase Hosting (Angular statique)     https://votre-projet.web.app
    │
    │  HTTPS  (environment.firebase.ts → apiUrl absolue)
    ▼
API NestJS publique                     https://votre-api.example.com/api
    │
    ▼
PostgreSQL
```

---

## Fichiers d'environnement (3 profils)

| Fichier | Commande build | `apiUrl` | Usage |
|---------|----------------|----------|-------|
| `environment.development.ts` | `ng serve` / `build:dev` | `http://localhost:3000/api` | Dev local |
| `environment.ts` | `npm run build` | `/api` | **Docker** (proxy Nginx) |
| `environment.firebase.ts` | `npm run build:firebase` | URL HTTPS publique | **Firebase** |

> Docker n'est **pas** cassé : `npm run build` utilise toujours `environment.ts` avec `/api`.

---

## Prérequis

1. **API déployée et accessible en HTTPS** (ex. `https://labflow-api.onrender.com`)
2. **CORS backend** configuré avec votre domaine Firebase :
   ```env
   FRONTEND_URL=https://votre-projet.web.app,https://votre-projet.firebaseapp.com
   ```
3. Node.js 20+ et compte Firebase
4. Firebase CLI : `npm install -g firebase-tools`

---

## Étape 1 — Configurer l'URL de l'API

Éditez `labflow-web/src/environments/environment.firebase.ts` :

```typescript
export const environment = {
  production: true,
  apiUrl: 'https://VOTRE-API-PUBLIQUE.com/api',  // ← remplacer
};
```

Testez l'API :
```powershell
Invoke-RestMethod https://VOTRE-API-PUBLIQUE.com/api/health
```

---

## Étape 2 — Lier le projet Firebase

```powershell
cd c:\Users\nassi\OneDrive\Desktop\LabFlow
copy .firebaserc.example .firebaserc
# Éditez .firebaserc : remplacez your-firebase-project-id par votre ID Firebase

firebase login
```

Ou en une commande :
```powershell
firebase use --add
```

---

## Étape 3 — Build Angular pour Firebase

```powershell
cd c:\Users\nassi\OneDrive\Desktop\LabFlow\labflow-web
npm ci
npm run build:firebase
```

Sortie : `labflow-web/dist/labflow-web/browser/`

Vérification : le build doit réussir sans erreur (warning budget dashboard SCSS acceptable).

---

## Étape 4 — Déployer sur Firebase Hosting

```powershell
cd c:\Users\nassi\OneDrive\Desktop\LabFlow
firebase deploy --only hosting
```

URL finale :
- `https://votre-projet.web.app`
- `https://votre-projet.firebaseapp.com`

---

## Étape 5 — Tests post-déploiement

| Test | Attendu |
|------|---------|
| Ouvrir `/login` | Page de connexion |
| F5 sur `/dashboard` (connecté) | Pas de 404 (rewrite SPA) |
| Login admin | Redirection dashboard |
| Dashboard KPIs | Données chargées (pas d'erreur CORS) |
| Créer une réservation | Succès |
| Menu Swagger (admin) | Ouvre `https://API/docs` |

Console navigateur (F12) : aucune erreur CORS ni `localhost`.

---

## Commandes récapitulatives

```powershell
# 1. Configurer apiUrl dans environment.firebase.ts

# 2. Build Firebase
cd labflow-web
npm run build:firebase

# 3. Deploy
cd ..
firebase deploy --only hosting
```

---

## SPA routing (refresh des pages)

`firebase.json` contient :

```json
"rewrites": [{ "source": "**", "destination": "/index.html" }]
```

Toutes les routes Angular (`/dashboard`, `/reservations`…) fonctionnent après F5.

`index.html` a déjà `<base href="/" />`.

---

## CORS et AuthInterceptor

| Côté | Détail |
|------|--------|
| **Frontend** | `AuthInterceptor` ajoute `Authorization: Bearer <token>` — pas de changement requis |
| **Backend** | Doit lister l'origine Firebase dans `FRONTEND_URL` (`main.ts`) |
| **JWT** | Stocké dans `localStorage` — fonctionne sur Firebase HTTPS |

Si CORS échoue : erreur dans la console → vérifier `FRONTEND_URL` sur le serveur API.

---

## Occurrences `/api` dans le projet

| Emplacement | Compatible Firebase ? |
|-------------|----------------------|
| `environment.ts` → `/api` | ✅ Docker uniquement |
| `environment.firebase.ts` → URL absolue | ✅ Firebase |
| `environment.development.ts` → localhost | ✅ Dev uniquement |
| `auth.service.ts`, `api.services.ts` | ✅ Utilisent `environment.apiUrl` |
| `layout.component.ts` → Swagger | ✅ Corrigé : `${environment.apiUrl}/docs` |
| `nginx.conf` → proxy `/api/` | Docker seulement (ignoré par Firebase) |

Aucun `localhost` dans le build Firebase si vous utilisez `build:firebase`.

---

## Modifications apportées au projet

| Fichier | Modification |
|---------|--------------|
| `environment.firebase.ts` | **Créé** — URL API publique pour Firebase |
| `environment.ts` | Commentaire — profil Docker |
| `environment.development.ts` | Commentaire — profil dev |
| `angular.json` | Config build `firebase` + fileReplacements |
| `package.json` | Script `build:firebase` |
| `layout.component.ts` | Swagger via `environment.apiUrl` |
| `firebase.json` | **Créé** — hosting + rewrites SPA |
| `.firebaserc.example` | **Créé** — modèle projet Firebase |
| `DEPLOIEMENT_FIREBASE.md` | **Créé** — ce guide |

**Non modifié (Docker intact) :** `Dockerfile`, `nginx.conf`, `docker-compose.yml`, `start-labflow.ps1`.

---

## Phrase pour la soutenance

> « Le frontend Angular est déployable sur Firebase Hosting via `npm run build:firebase`. En local, Docker utilise un proxy Nginx (`/api`). En production Firebase, l'API REST est appelée par URL HTTPS publique, ce qui respecte l'architecture standard d'une SPA Angular. »

---

*LabFlow — GLID IIT*
