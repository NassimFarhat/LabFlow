import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { finalize } from 'rxjs';
import { Category } from '../../core/models/category.model';
import { Equipment, EquipmentStatus } from '../../core/models/equipment.model';
import { CategoriesService, EquipmentService } from '../../core/services/api.services';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-equipment-form-dialog',
  templateUrl: './equipment-form-dialog.component.html',
  standalone: false,
})
export class EquipmentFormDialogComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(EquipmentService);
  private readonly categoriesService = inject(CategoriesService);
  private readonly ref = inject(MatDialogRef<EquipmentFormDialogComponent>);
  private readonly toast = inject(ToastService);
  readonly data = inject<Equipment | null>(MAT_DIALOG_DATA);
  categories: Category[] = [];
  loading = false;
  readonly form = this.fb.nonNullable.group({
    name: [this.data?.name ?? '', Validators.required],
    inventoryCode: [this.data?.inventoryCode ?? '', Validators.required],
    description: [this.data?.description ?? ''],
    quantity: [this.data?.quantity ?? 1, [Validators.required, Validators.min(1)]],
    location: [this.data?.location ?? '', Validators.required],
    status: [this.data?.status ?? EquipmentStatus.AVAILABLE, Validators.required],
    categoryId: [this.data?.category.id ?? '', Validators.required],
  });

  ngOnInit(): void {
    this.categoriesService.getAll().subscribe((response) => (this.categories = response.data));
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading = true;
    const request = this.data
      ? this.service.update(this.data.id, this.form.getRawValue())
      : this.service.create(this.form.getRawValue());
    request.pipe(finalize(() => (this.loading = false))).subscribe(() => {
      this.toast.success(this.data ? 'Équipement mis à jour.' : 'Équipement créé.');
      this.ref.close(true);
    });
  }
}
