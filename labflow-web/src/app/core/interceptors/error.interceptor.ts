import {
  HttpErrorResponse,
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
} from '@angular/common/http';
import { Injectable } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { catchError, Observable, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
@Injectable()
export class ErrorInterceptor implements HttpInterceptor {
  constructor(
    private snack: MatSnackBar,
    private auth: AuthService,
  ) {}
  intercept(req: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    return next.handle(req).pipe(
      catchError((error: HttpErrorResponse) => {
        const raw = error.error?.message;
        const message = Array.isArray(raw) ? raw.join(' · ') : raw || 'Une erreur est survenue.';
        this.snack.open(message, 'Fermer', { duration: 5000, panelClass: ['error-snackbar'] });
        if (error.status === 401 && this.auth.isAuthenticated) this.auth.logout();
        return throwError(() => error);
      }),
    );
  }
}
