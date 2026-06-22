import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { finalize } from 'rxjs';
import { LabEvent } from '../../core/models/event.model';
import { EventsService } from '../../core/services/api.services';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { EventFormDialogComponent } from './event-form-dialog.component';

@Component({
  selector: 'app-events',
  templateUrl: './events.component.html',
  styleUrls: ['./events.component.scss'],
  standalone: false,
})
export class EventsComponent implements OnInit {
  readonly skeletonItems = [1, 2, 3];
  data: LabEvent[] = [];
  search = '';
  loading = true;
  selected?: LabEvent;

  constructor(
    private service: EventsService,
    public auth: AuthService,
    private dialog: MatDialog,
    private toast: ToastService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit() {
    this.load();
  }

  load() {
    this.loading = true;
    this.service
      .getAll(1, 100, this.search)
      .pipe(finalize(() => (this.loading = false)))
      .subscribe((r) => {
        this.data = r.data;
        this.cdr.detectChanges();
      });
  }

  open(item?: LabEvent) {
    this.dialog
      .open(EventFormDialogComponent, { data: item, width: '600px', maxWidth: '96vw' })
      .afterClosed()
      .subscribe((ok) => ok && this.load());
  }

  remove(item?: LabEvent) {
    if (!item) return;
    this.dialog
      .open(ConfirmDialogComponent, {
        data: { title: 'Supprimer l’événement', message: `Supprimer « ${item.title} » ?` },
      })
      .afterClosed()
      .subscribe((ok) => {
        if (!ok) return;
        this.service.delete(item.id).subscribe(() => {
          this.toast.success('Événement supprimé.');
          this.load();
        });
      });
  }

  get thisWeekCount() {
    const now = new Date();
    const weekEnd = new Date(now);
    weekEnd.setDate(now.getDate() + 7);
    return this.data.filter(
      (item) => item.status === 'PLANNED' && new Date(item.startDate) <= weekEnd,
    ).length;
  }

  get plannedCount() {
    return this.data.filter((item) => item.status === 'PLANNED').length;
  }

  get participantsCount() {
    return this.data.reduce((sum, item) => sum + item.participants.length, 0);
  }

  get avgOccupancy() {
    if (!this.data.length) return 0;
    const total = this.data.reduce((sum, item) => sum + this.capacityPercent(item), 0);
    return Math.round(total / this.data.length);
  }

  capacityPercent(item: LabEvent) {
    return item.capacity ? Math.min(Math.round((item.participants.length / item.capacity) * 100), 100) : 0;
  }

  statusLabel(status: string) {
    return { PLANNED: 'Planifié', ONGOING: 'En cours', COMPLETED: 'Terminé', CANCELLED: 'Annulé' }[status] ?? status;
  }

  joined(item: LabEvent) {
    const id = this.auth.user?.member?.id;
    return Boolean(id && item.participants.some((p) => p.id === id));
  }

  toggleJoin(item: LabEvent) {
    const leaving = this.joined(item);
    (leaving ? this.service.leave(item.id) : this.service.join(item.id)).subscribe(() => {
      this.toast.success(leaving ? 'Inscription annulée.' : 'Inscription confirmée.');
      this.load();
    });
  }
}
