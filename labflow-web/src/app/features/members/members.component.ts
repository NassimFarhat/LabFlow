import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { PageEvent } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { finalize } from 'rxjs';
import { Member } from '../../core/models/member.model';
import { MembersService } from '../../core/services/api.services';
import { ToastService } from '../../core/services/toast.service';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { MemberFormDialogComponent } from './member-form-dialog.component';

@Component({ selector: 'app-members', templateUrl: './members.component.html', standalone: false })
export class MembersComponent implements OnInit {
  readonly skeletonRows = [1, 2, 3, 4, 5];
  readonly columns = ['member', 'cin', 'type', 'status', 'createdAt', 'actions'];
  readonly dataSource = new MatTableDataSource<Member>([]);
  data: Member[] = [];
  total = 0;
  page = 1;
  limit = 10;
  search = '';
  initialLoading = true;
  tableLoading = false;

  constructor(
    private service: MembersService,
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

  applySearch(value: string) {
    this.search = value.trim();
    this.page = 1;
    this.load();
  }

  pageChange(e: PageEvent) {
    this.page = e.pageIndex + 1;
    this.limit = e.pageSize;
    this.load();
  }

  open(member?: Member) {
    this.dialog
      .open(MemberFormDialogComponent, { data: member, width: '600px', maxWidth: '96vw', disableClose: true })
      .afterClosed()
      .subscribe((saved) => saved && this.load());
  }

  remove(member: Member) {
    this.dialog
      .open(ConfirmDialogComponent, {
        data: {
          title: 'Supprimer le membre',
          message: `Confirmer la suppression de ${member.firstName} ${member.lastName} ?`,
        },
      })
      .afterClosed()
      .subscribe((ok) => {
        if (!ok) return;
        this.service.delete(member.id).subscribe(() => {
          this.toast.success('Membre supprimé.');
          this.load();
        });
      });
  }

  get activeCount() {
    return this.data.filter((item) => item.status === 'ACTIVE').length;
  }
  get studentCount() {
    return this.data.filter((item) => item.type === 'STUDENT').length;
  }
  get researcherCount() {
    return this.data.filter((item) => item.type === 'RESEARCHER').length;
  }
  typeLabel(type: string) {
    return { STUDENT: 'Étudiant', TEACHER: 'Enseignant', RESEARCHER: 'Chercheur' }[type] ?? type;
  }
}
