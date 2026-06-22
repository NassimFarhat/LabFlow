/**
 * Profil Docker / Nginx — `npm run build` (configuration production Angular).
 * apiUrl relatif : le proxy Nginx du conteneur web redirige /api → NestJS.
 *
 * Ne pas confondre avec environment.firebase.ts (déploiement Firebase Hosting).
 */
export const environment = {
  production: true,
  apiUrl: '/api',
};
