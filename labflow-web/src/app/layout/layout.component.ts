import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { Component, OnDestroy } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { environment } from '../../environments/environment';
import { AuthService } from '../core/services/auth.service';

@Component({
  selector: 'app-layout',
  templateUrl: './layout.component.html',
  styleUrls: ['./layout.component.scss'],
  standalone: false,
})
export class LayoutComponent implements OnDestroy {
  mobile = false;
  collapsed = false;
  private destroy$ = new Subject<void>();
  readonly nav = [
    { label: 'Tableau de bord', icon: 'space_dashboard', route: '/dashboard' },
    { label: 'Membres', icon: 'groups', route: '/members', admin: true },
    { label: 'Catégories', icon: 'category', route: '/categories', admin: true },
    { label: 'Équipements', icon: 'precision_manufacturing', route: '/equipment' },
    { label: 'Réservations', icon: 'event_available', route: '/reservations' },
    { label: 'Événements', icon: 'calendar_month', route: '/events' },
    { label: 'Utilisateurs', icon: 'admin_panel_settings', route: '/users', admin: true },
  ];

  get visibleNav() {
    return this.nav.filter((item) => !item.admin || this.auth.isAdmin);
  }

  constructor(
    public auth: AuthService,
    breakpoints: BreakpointObserver,
  ) {
    breakpoints
      .observe([Breakpoints.Handset, Breakpoints.TabletPortrait])
      .pipe(takeUntil(this.destroy$))
      .subscribe((r) => (this.mobile = r.matches));
  }

  toggleCollapse(): void {
    this.collapsed = !this.collapsed;
  }

  openApiDocs(): void {
    const base = environment.apiUrl.replace(/\/$/, '');
    window.open(`${base}/docs`, '_blank', 'noopener');
  }

  logout(): void {
    this.auth.logout();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
