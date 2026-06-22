import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { finalize, timeout, catchError, of } from 'rxjs';
import {
  DashboardDistributionPoint,
  DashboardSeriesPoint,
  DashboardService,
  DashboardSummary,
} from '../../core/services/api.services';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
  standalone: false,
})
export class DashboardComponent implements OnInit {
  readonly today = new Date();
  readonly skeletonItems = [1, 2, 3, 4];
  loading = true;
  loadError = false;
  data?: DashboardSummary;

  constructor(
    private service: DashboardService,
    public auth: AuthService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit() {
    this.fetch();
  }

  fetch() {
    this.loading = true;
    this.loadError = false;
    this.service
      .summary()
      .pipe(
        timeout(25000),
        catchError(() => {
          this.loadError = true;
          return of(undefined);
        }),
        finalize(() => {
          this.loading = false;
          this.cdr.detectChanges();
        }),
      )
      .subscribe((data) => {
        if (data) {
          this.data = data;
          this.cdr.detectChanges();
        }
      });
  }

  get greetingName(): string {
    const user = this.auth.user;
    if (!user) return '';
    if (user.firstName === 'Responsable' || user.firstName === 'Administrateur') {
      return this.auth.roleLabel(user.role);
    }
    return user.firstName;
  }

  get isEmptyLab() {
    return (
      (this.data?.cards.equipment ?? 0) === 0 && (this.data?.cards.members ?? 0) === 0
    );
  }

  get maxReservations() {
    const values = this.data?.reservationSeries.map((item) => item.total) ?? [];
    return Math.max(...values, 1);
  }

  get hasChartData() {
    return (this.data?.reservationSeries ?? []).some((item) => item.total > 0);
  }

  get totalReservationStatus() {
    return Math.max(
      (this.data?.reservationStatus ?? []).reduce((sum, item) => sum + item.value, 0),
      1,
    );
  }

  get totalEquipmentStatus() {
    return Math.max(
      (this.data?.equipmentStatus ?? []).reduce((sum, item) => sum + item.value, 0),
      1,
    );
  }

  get primaryLinePoints() {
    return this.linePoints(this.data?.reservationSeries ?? []);
  }

  get areaPath() {
    const points = this.primaryLinePoints;
    if (!points) return '';
    return `M 0 130 ${points} L 500 160 L 0 160 Z`;
  }

  get statusGradient() {
    return this.donutGradient(this.data?.reservationStatus ?? [], [
      '#f59e0b',
      '#16a34a',
      '#ef4444',
      '#64748b',
    ]);
  }

  get equipmentStatusGradient() {
    return this.donutGradient(this.data?.equipmentStatus ?? [], [
      '#16a34a',
      '#f59e0b',
      '#ef4444',
    ]);
  }

  donutGradient(points: DashboardDistributionPoint[], colors: string[]) {
    const total = points.reduce((sum, item) => sum + item.value, 0);
    if (total === 0) return '#e2e8f0 0% 100%';
    let cursor = 0;
    return points
      .map((item, index) => {
        const start = cursor;
        const end = cursor + (item.value / total) * 100;
        cursor = end;
        return `${colors[index] ?? '#0f766e'} ${start}% ${end}%`;
      })
      .join(', ');
  }

  linePoints(series: DashboardSeriesPoint[]) {
    if (!series.length) return '';
    const max = Math.max(...series.map((item) => item.total), 1);
    return series
      .map((item, index) => {
        const x = series.length === 1 ? 250 : Math.round((index / (series.length - 1)) * 500);
        const y = Math.round(130 - (item.total / max) * 110);
        return `${x},${y}`;
      })
      .join(' ');
  }

  barHeight(total: number) {
    const max = this.maxReservations;
    return Math.max(Math.round((total / max) * 100), total > 0 ? 8 : 0);
  }

  percentage(value: number, total = this.maxReservations) {
    return Math.max(Math.round((value / Math.max(total, 1)) * 100), value > 0 ? 6 : 0);
  }

  categoryPercent(value: number) {
    const total = this.data?.cards.equipment ?? 1;
    return Math.max(Math.round((value / Math.max(total, 1)) * 100), value > 0 ? 4 : 0);
  }

  statusClass(status?: string) {
    return {
      PENDING: 'status-warning',
      APPROVED: 'status-success',
      REJECTED: 'status-danger',
      CANCELLED: 'status-muted',
      AVAILABLE: 'status-success',
      MAINTENANCE: 'status-warning',
      OUT_OF_SERVICE: 'status-danger',
    }[status ?? ''] ?? 'status-info';
  }

  statusLabel(status?: string) {
    return (
      {
        PENDING: 'En attente',
        APPROVED: 'Approuvée',
        REJECTED: 'Refusée',
        CANCELLED: 'Annulée',
        AVAILABLE: 'Disponible',
        MAINTENANCE: 'Maintenance',
        OUT_OF_SERVICE: 'Hors service',
      }[status ?? ''] ?? status ?? '—'
    );
  }

  trackByLabel(_: number, item: DashboardDistributionPoint) {
    return item.label;
  }
}
