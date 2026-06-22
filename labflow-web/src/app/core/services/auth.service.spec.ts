import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { environment } from '../../../environments/environment';
import { UserRole } from '../models/user.model';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let http: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [AuthService, provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('stores the JWT and authenticated user after login', () => {
    service
      .login({ email: 'admin@labflow.tn', password: 'Admin@123' })
      .subscribe((response) => expect(response.accessToken).toBe('jwt-token'));

    const request = http.expectOne(`${environment.apiUrl}/auth/login`);
    expect(request.request.method).toBe('POST');
    request.flush({
      accessToken: 'jwt-token',
      user: {
        id: 'user-1',
        email: 'admin@labflow.tn',
        firstName: 'Admin',
        lastName: 'LabFlow',
        role: UserRole.ADMIN,
        isActive: true,
        createdAt: new Date().toISOString(),
      },
    });

    expect(service.token).toBe('jwt-token');
    expect(service.isAdmin).toBe(true);
  });
});
