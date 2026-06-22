import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { PageEvent } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { finalize } from 'rxjs';
import { User } from '../../core/models/user.model';
import { UsersService } from '../../core/services/api.services';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { UserFormDialogComponent } from './user-form-dialog.component';

@Component({ selector: 'app-users', templateUrl: './users.component.html', standalone: false })
export class UsersComponent implements OnInit {
  readonly skeletonRows = [1, 2, 3, 4, 5];
  readonly columns = ['user', 'role', 'member', 'status', 'createdAt', 'actions'];
  readonly dataSource = new MatTableDataSource<User>([]);
  data: User[] = [];
  total = 0;
  page = 1;
  limit = 10;
  search = '';
  initialLoading = true;
  tableLoading = false;

  constructor(
    private service: UsersService,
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
      .getAll(this.page, this.limit, this.search)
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

  get adminCount() {
    return this.data.filter((item) => item.role === 'ADMIN').length;
  }
  get activeCount() {
    return this.data.filter((item) => item.isActive).length;
  }
  get linkedCount() {
    return this.data.filter((item) => Boolean(item.member)).length;
  }

  roleLabel(role?: string) {
    return this.auth.roleLabel(role);
  }

  pageChange(e: PageEvent) {
    this.page = e.pageIndex + 1;
    this.limit = e.pageSize;
    this.load();
  }

  open(item?: User) {
    this.dialog
      .open(UserFormDialogComponent, { data: item, width: '600px', maxWidth: '96vw' })
      .afterClosed()
      .subscribe((ok) => ok && this.load());
  }

  toggle(item: User) {
    this.dialog
      .open(ConfirmDialogComponent, {
        data: {
          title: item.isActive ? 'Désactiver le compte' : 'Activer le compte',
          message: `Confirmer le changement de statut de ${item.email} ?`,
        },
      })
      .afterClosed()
      .subscribe((ok) => {
        if (!ok) return;
        this.service.toggleStatus(item.id).subscribe(() => {
          this.toast.success(item.isActive ? 'Compte désactivé.' : 'Compte activé.');
          this.load();
        });
      });
  }
}
