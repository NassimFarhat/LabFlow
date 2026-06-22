import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { PageEvent } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { finalize } from 'rxjs';
import { Reservation, ReservationStatus } from '../../core/models/reservation.model';
import { ReservationsService } from '../../core/services/api.services';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { ReservationFormDialogComponent } from './reservation-form-dialog.component';

@Component({
  selector: 'app-reservations',
  templateUrl: './reservations.component.html',
  standalone: false,
})
export class ReservationsComponent implements OnInit {
  readonly statusEnum = ReservationStatus;
  readonly skeletonRows = [1, 2, 3, 4, 5];
  readonly columns = ['equipment', 'member', 'period', 'purpose', 'status', 'actions'];
  readonly dataSource = new MatTableDataSource<Reservation>([]);
  data: Reservation[] = [];
  total = 0;
  page = 1;
  limit = 10;
  status = '';
  initialLoading = true;
  tableLoading = false;

  constructor(
    private service: ReservationsService,
    public auth: AuthService,
    private dialog: MatDialog,
    private toast: ToastService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit() {
    this.load();
  }

  load() {
    this.tableLoading = true;
    this.service
      .getAll(this.page, this.limit, this.status)
      .pipe(
        finalize(() => {
          this.tableLoading = false;
          this.initialLoading = false;
          this.cdr.detectChanges();
        }),
      )
      .subscribe((r) => {
        this.data = r.data;
        this.dataSource.data = r.data;
        this.total = r.total;
        this.cdr.detectChanges();
      });
  }

  pageChange(e: PageEvent) {
    this.page = e.pageIndex + 1;
    this.limit = e.pageSize;
    this.load();
  }

  open() {
    this.dialog
      .open(ReservationFormDialogComponent, { width: '600px', maxWidth: '96vw' })
      .afterClosed()
      .subscribe((ok) => ok && this.load());
  }

  decision(item: Reservation, status: ReservationStatus) {
    const verb = status === ReservationStatus.APPROVED ? 'approuver' : 'refuser';
    this.dialog
      .open(ConfirmDialogComponent, {
        data: {
          title: `${verb.charAt(0).toUpperCase() + verb.slice(1)} la réservation`,
          message: `Voulez-vous ${verb} cette demande ?`,
        },
      })
      .afterClosed()
      .subscribe((ok) => {
        if (!ok) return;
        this.service.updateStatus(item.id, status).subscribe(() => {
          this.toast.success(
            status === ReservationStatus.APPROVED
              ? 'Réservation approuvée.'
              : 'Réservation refusée.',
          );
          this.load();
        });
      });
  }

  cancel(item: Reservation) {
    this.dialog
      .open(ConfirmDialogComponent, {
        data: {
          title: 'Annuler la réservation',
          message: 'Confirmer l’annulation de cette réservation ?',
        },
      })
      .afterClosed()
      .subscribe((ok) => {
        if (!ok) return;
        this.service.cancel(item.id).subscribe(() => {
          this.toast.success('Réservation annulée.');
          this.load();
        });
      });
  }

  get pendingCount() {
    return this.data.filter((item) => item.status === ReservationStatus.PENDING).length;
  }
  get approvedCount() {
    return this.data.filter((item) => item.status === ReservationStatus.APPROVED).length;
  }
  get rejectedCount() {
    return this.data.filter(
      (item) => item.status === ReservationStatus.REJECTED || item.status === ReservationStatus.CANCELLED,
    ).length;
  }
  statusLabel(s: string) {
    return (
      { PENDING: 'En attente', APPROVED: 'Approuvée', REJECTED: 'Refusée', CANCELLED: 'Annulée' }[
        s
      ] ?? s
    );
  }
}
