import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { LoginResponse, User, UserRole } from '../models/user.model';
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly tokenKey = 'labflow_token';
  private readonly userKey = 'labflow_user';
  private readonly userSubject = new BehaviorSubject<User | null>(this.readUser());
  readonly user$ = this.userSubject.asObservable();
  constructor(
    private readonly http: HttpClient,
    private readonly router: Router,
  ) {}
  login(credentials: { email: string; password: string }): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${environment.apiUrl}/auth/login`, credentials).pipe(
      tap((response) => {
        localStorage.setItem(this.tokenKey, response.accessToken);
        localStorage.setItem(this.userKey, JSON.stringify(response.user));
        this.userSubject.next(response.user);
      }),
    );
  }
  loadProfile(): Observable<User> {
    return this.http.get<User>(`${environment.apiUrl}/auth/me`).pipe(
      tap((user) => {
        localStorage.setItem(this.userKey, JSON.stringify(user));
        this.userSubject.next(user);
      }),
    );
  }
  logout(): void {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.userKey);
    this.userSubject.next(null);
    void this.router.navigate(['/login']);
  }
  get token(): string | null {
    return localStorage.getItem(this.tokenKey);
  }
  get user(): User | null {
    return this.userSubject.value;
  }
  get isAuthenticated(): boolean {
    return Boolean(this.token);
  }
  get isAdmin(): boolean {
    return this.user?.role === UserRole.ADMIN;
  }
  roleLabel(role?: UserRole | string): string {
    return (
      {
        [UserRole.ADMIN]: 'Administrateur',
        [UserRole.USER]: 'Utilisateur',
      }[role ?? ''] ?? '—'
    );
  }
  private readUser(): User | null {
    try {
      const value = localStorage.getItem(this.userKey);
      return value ? (JSON.parse(value) as User) : null;
    } catch {
      return null;
    }
  }
}
