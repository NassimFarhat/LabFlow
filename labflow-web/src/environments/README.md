# Profils d'environnement Angular — LabFlow

Trois profils distincts, **sans confusion** entre Docker et Firebase.

| Fichier | Commande | `apiUrl` | Déploiement |
|---------|----------|----------|-------------|
| `environment.development.ts` | `ng serve` / `npm run build:dev` | `http://localhost:3000/api` | Dev local |
| `environment.ts` | `npm run build` | `/api` (relatif) | **Docker** + Nginx proxy |
| `environment.firebase.ts` | `npm run build:firebase` | `https://…/api` (absolu) | **Firebase Hosting** |

## Pourquoi pas `environment.production.ts` pour Firebase ?

En Angular, **production** = build optimisé par défaut (`ng build`).  
Notre build production Docker utilise `environment.ts` avec `/api` (proxy Nginx).

Firebase est un **profil de déploiement séparé** → `environment.firebase.ts` + config `firebase` dans `angular.json`.

```text
ng build                    → Docker (environment.ts, /api)
ng build --configuration firebase  → Firebase (environment.firebase.ts, URL cloud)
ng serve                    → Dev (environment.development.ts, localhost)
```

## Avant déploiement Firebase

1. Éditer `environment.firebase.ts` → URL API publique HTTPS
2. Configurer CORS backend (`FRONTEND_URL` = domaine `.web.app`)
3. `npm run build:firebase` puis `firebase deploy --only hosting`

Voir [DEPLOIEMENT_FIREBASE.md](../DEPLOIEMENT_FIREBASE.md).
