import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { PageEvent } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { finalize } from 'rxjs';
import { Category } from '../../core/models/category.model';
import { Equipment } from '../../core/models/equipment.model';
import { CategoriesService, EquipmentService } from '../../core/services/api.services';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { EquipmentFormDialogComponent } from './equipment-form-dialog.component';
@Component({
  selector: 'app-equipment',
  templateUrl: './equipment.component.html',
  standalone: false,
})
export class EquipmentComponent implements OnInit {
  readonly skeletonRows = [1, 2, 3, 4, 5];
  readonly columns = ['equipment', 'category', 'availability', 'location', 'status', 'actions'];
  readonly dataSource = new MatTableDataSource<Equipment>([]);
  data: Equipment[] = [];
  categories: Category[] = [];
  total = 0;
  page = 1;
  limit = 10;
  search = '';
  categoryId = '';
  initialLoading = true;
  tableLoading = false;
  constructor(
    private service: EquipmentService,
    private categoryService: CategoriesService,
    public auth: AuthService,
    private dialog: MatDialog,
    private toast: ToastService,
    private cdr: ChangeDetectorRef,
  ) {}
  ngOnInit() {
    this.categoryService.getAll().subscribe((r) => {
      this.categories = r.data;
      this.cdr.detectChanges();
    });
    this.load();
  }
  load() {
    this.tableLoading = true;
    this.service
      .getAll(this.page, this.limit, this.search, { categoryId: this.categoryId || undefined })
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
  applySearch(v: string) {
    this.search = v.trim();
    this.page = 1;
    this.load();
  }
  pageChange(e: PageEvent) {
    this.page = e.pageIndex + 1;
    this.limit = e.pageSize;
    this.load();
  }
  open(item?: Equipment) {
    this.dialog
      .open(EquipmentFormDialogComponent, { data: item, width: '600px', maxWidth: '96vw' })
      .afterClosed()
      .subscribe((ok) => ok && this.load());
  }
  remove(item: Equipment) {
    this.dialog
      .open(ConfirmDialogComponent, {
        data: { title: 'Supprimer l’équipement', message: `Supprimer « ${item.name} » ?` },
      })
      .afterClosed()
      .subscribe((ok) => {
        if (!ok) return;
        this.service.delete(item.id).subscribe(() => {
          this.toast.success('Équipement supprimé.');
          this.load();
        });
      });
  }

  get availableCount() {
    return this.data.filter((item) => item.status === 'AVAILABLE').length;
  }
  get maintenanceCount() {
    return this.data.filter((item) => item.status === 'MAINTENANCE').length;
  }
  availabilityPercent(item: Equipment) {
    return item.quantity ? Math.round((item.availableQuantity / item.quantity) * 100) : 0;
  }
  statusLabel(s: string) {
    return (
      { AVAILABLE: 'Disponible', MAINTENANCE: 'Maintenance', OUT_OF_SERVICE: 'Hors service' }[s] ??
      s
    );
  }
}
