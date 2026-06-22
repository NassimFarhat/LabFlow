import { Injectable } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';

@Injectable({ providedIn: 'root' })
export class ToastService {
  constructor(private readonly snack: MatSnackBar) {}

  success(message: string): void {
    this.snack.open(message, 'Fermer', {
      duration: 3500,
      panelClass: ['success-snackbar', 'app-toast'],
      horizontalPosition: 'end',
      verticalPosition: 'top',
    });
  }

  error(message: string): void {
    this.snack.open(message, 'Fermer', {
      duration: 5000,
      panelClass: ['error-snackbar', 'app-toast'],
      horizontalPosition: 'end',
      verticalPosition: 'top',
    });
  }
}
