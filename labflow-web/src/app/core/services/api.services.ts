import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { PaginatedResponse } from '../models/api.model';
import { Category } from '../models/category.model';
import { Equipment } from '../models/equipment.model';
import { LabEvent } from '../models/event.model';
import { Member } from '../models/member.model';
import { Reservation } from '../models/reservation.model';
import { User } from '../models/user.model';
const params = (
  page = 1,
  limit = 10,
  search = '',
  extra: Record<string, string | undefined> = {},
) => {
  let p = new HttpParams().set('page', page).set('limit', limit);
  if (search) p = p.set('search', search);
  Object.entries(extra).forEach(([k, v]) => {
    if (v) p = p.set(k, v);
  });
  return p;
};
@Injectable({ providedIn: 'root' })
export class MembersService {
  private url = `${environment.apiUrl}/members`;
  constructor(private http: HttpClient) {}
  getAll(page = 1, limit = 10, search = '') {
    return this.http.get<PaginatedResponse<Member>>(this.url, {
      params: params(page, limit, search),
    });
  }
  create(body: Partial<Member>) {
    return this.http.post<Member>(this.url, body);
  }
  update(id: string, body: Partial<Member>) {
    return this.http.patch<Member>(`${this.url}/${id}`, body);
  }
  delete(id: string) {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
@Injectable({ providedIn: 'root' })
export class CategoriesService {
  private url = `${environment.apiUrl}/categories`;
  constructor(private http: HttpClient) {}
  getAll(page = 1, limit = 100, search = '') {
    return this.http.get<PaginatedResponse<Category>>(this.url, {
      params: params(page, limit, search),
    });
  }
  create(body: Partial<Category>) {
    return this.http.post<Category>(this.url, body);
  }
  update(id: string, body: Partial<Category>) {
    return this.http.patch<Category>(`${this.url}/${id}`, body);
  }
  delete(id: string) {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
@Injectable({ providedIn: 'root' })
export class EquipmentService {
  private url = `${environment.apiUrl}/equipment`;
  constructor(private http: HttpClient) {}
  getAll(page = 1, limit = 10, search = '', extra: Record<string, string | undefined> = {}) {
    return this.http.get<PaginatedResponse<Equipment>>(this.url, {
      params: params(page, limit, search, extra),
    });
  }
  create(body: Record<string, unknown>) {
    return this.http.post<Equipment>(this.url, body);
  }
  update(id: string, body: Record<string, unknown>) {
    return this.http.patch<Equipment>(`${this.url}/${id}`, body);
  }
  delete(id: string) {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
@Injectable({ providedIn: 'root' })
export class ReservationsService {
  private url = `${environment.apiUrl}/reservations`;
  constructor(private http: HttpClient) {}
  getAll(page = 1, limit = 10, status = '') {
    return this.http.get<PaginatedResponse<Reservation>>(this.url, {
      params: params(page, limit, '', { status }),
    });
  }
  create(body: Record<string, unknown>) {
    return this.http.post<Reservation>(this.url, body);
  }
  updateStatus(id: string, status: string, decisionNote = '') {
    return this.http.patch<Reservation>(`${this.url}/${id}/status`, { status, decisionNote });
  }
  cancel(id: string) {
    return this.http.patch<Reservation>(`${this.url}/${id}/cancel`, {});
  }
}
@Injectable({ providedIn: 'root' })
export class EventsService {
  private url = `${environment.apiUrl}/events`;
  constructor(private http: HttpClient) {}
  getAll(page = 1, limit = 10, search = '') {
    return this.http.get<PaginatedResponse<LabEvent>>(this.url, {
      params: params(page, limit, search),
    });
  }
  create(body: Record<string, unknown>) {
    return this.http.post<LabEvent>(this.url, body);
  }
  update(id: string, body: Record<string, unknown>) {
    return this.http.patch<LabEvent>(`${this.url}/${id}`, body);
  }
  delete(id: string) {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
  join(id: string) {
    return this.http.post<LabEvent>(`${this.url}/${id}/join`, {});
  }
  leave(id: string) {
    return this.http.post<LabEvent>(`${this.url}/${id}/leave`, {});
  }
}
@Injectable({ providedIn: 'root' })
export class UsersService {
  private url = `${environment.apiUrl}/users`;
  constructor(private http: HttpClient) {}
  getAll(page = 1, limit = 10, search = '') {
    return this.http.get<PaginatedResponse<User>>(this.url, {
      params: params(page, limit, search),
    });
  }
  create(body: Record<string, unknown>) {
    return this.http.post<User>(this.url, body);
  }
  update(id: string, body: Record<string, unknown>) {
    return this.http.patch<User>(`${this.url}/${id}`, body);
  }
  toggleStatus(id: string) {
    return this.http.patch<User>(`${this.url}/${id}/status`, {});
  }
}
export interface DashboardSeriesPoint {
  label: string;
  pending: number;
  approved: number;
  rejected: number;
  cancelled: number;
  total: number;
}

export interface DashboardDistributionPoint {
  label: string;
  status?: string;
  icon?: string;
  value: number;
  available?: number;
}

export interface DashboardTimelineItem {
  id: string;
  equipmentName: string;
  inventoryCode: string;
  memberName: string;
  purpose: string;
  status: string;
  startDate: string;
}

export interface DashboardEventItem {
  id: string;
  title: string;
  location: string;
  startDate: string;
  capacity: number;
  participantsCount: number;
  status: string;
}

export interface DashboardAlert {
  type: 'warning' | 'danger' | 'success' | 'info';
  title: string;
  message: string;
}

export interface DashboardSummary {
  cards: {
    members: number;
    activeMembers: number;
    equipment: number;
    availableEquipment: number;
    maintenanceEquipment: number;
    outOfServiceEquipment: number;
    pendingReservations: number;
    approvedReservations: number;
    upcomingEvents: number;
    totalReservations: number;
    categories: number;
    eventOccupancyRate: number;
  };
  reservationSeries: DashboardSeriesPoint[];
  reservationStatus: DashboardDistributionPoint[];
  equipmentStatus: DashboardDistributionPoint[];
  equipmentByCategory: DashboardDistributionPoint[];
  approvalRate: number;
  availabilityRate: number;
  alerts: DashboardAlert[];
  recentReservations: DashboardTimelineItem[];
  upcomingEvents: DashboardEventItem[];
}
@Injectable({ providedIn: 'root' })
export class DashboardService {
  constructor(private http: HttpClient) {}
  summary(): Observable<DashboardSummary> {
    return this.http.get<DashboardSummary>(`${environment.apiUrl}/dashboard/summary`);
  }
}
