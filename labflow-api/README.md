# LabFlow API

API REST NestJS 11 de LabFlow avec TypeORM, PostgreSQL, JWT, rôles et Swagger.

## Exécution locale

```powershell
Copy-Item .env.example .env
npm ci
npm run seed
npm run start:dev
```

- API : `http://localhost:3000/api`
- Swagger : `http://localhost:3000/api/docs`
- Santé : `http://localhost:3000/api/health`

## Validation

```powershell
npm run build
npm run lint
npm test
npm run test:e2e
```
