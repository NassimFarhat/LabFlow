import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Category } from '../../core/models/category.model';
import { CategoriesService } from '../../core/services/api.services';
import { ToastService } from '../../core/services/toast.service';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { CategoryFormDialogComponent } from './category-form-dialog.component';
@Component({
  selector: 'app-categories',
  templateUrl: './categories.component.html',
  styleUrls: ['./categories.component.scss'],
  standalone: false,
})
export class CategoriesComponent implements OnInit {
  data: Category[] = [];
  loading = true;
  selected?: Category;
  constructor(
    private service: CategoriesService,
    private dialog: MatDialog,
    private toast: ToastService,
    private cdr: ChangeDetectorRef,
  ) {}
  ngOnInit() {
    this.load();
  }
  load() {
    this.loading = true;
    this.service.getAll().subscribe({
      next: (r) => {
        this.data = r.data;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.loading = false;
        this.cdr.detectChanges();
      },
    });
  }

  get equipmentTotal() {
    return this.data.reduce((sum, item) => sum + (item.equipment?.length ?? 0), 0);
  }
  get populatedCategories() {
    return this.data.filter((item) => (item.equipment?.length ?? 0) > 0).length;
  }
  open(item?: Category) {
    this.dialog
      .open(CategoryFormDialogComponent, { data: item, width: '540px' })
      .afterClosed()
      .subscribe((ok) => ok && this.load());
  }
  remove(item?: Category) {
    if (!item) return;
    this.dialog
      .open(ConfirmDialogComponent, {
        data: { title: 'Supprimer la catégorie', message: `Supprimer « ${item.name} » ?` },
      })
      .afterClosed()
      .subscribe((ok) => {
        if (!ok) return;
        this.service.delete(item.id).subscribe(() => {
          this.toast.success('Catégorie supprimée.');
          this.load();
        });
      });
  }
}
