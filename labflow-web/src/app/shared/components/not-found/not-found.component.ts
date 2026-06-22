import { Component } from '@angular/core';
@Component({
  selector: 'app-not-found',
  template:
    '<div class="not-found"><div><mat-icon>travel_explore</mat-icon><h1>Page introuvable</h1><p>La page demandée n’existe pas ou a été déplacée.</p><a mat-flat-button color="primary" routerLink="/dashboard">Retour au dashboard</a></div></div>',
  styles: [
    '.not-found{min-height:100vh;display:grid;place-items:center;text-align:center;background:#eef2f6}.not-found mat-icon{font-size:64px;width:64px;height:64px;color:#173b66}.not-found h1{font-size:32px;margin:16px 0 8px}.not-found p{color:#667085;margin-bottom:24px}',
  ],
  standalone: false,
})
export class NotFoundComponent {}
