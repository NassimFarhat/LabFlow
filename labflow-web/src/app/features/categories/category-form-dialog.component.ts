import { Component, inject } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { finalize } from 'rxjs';
import { Category } from '../../core/models/category.model';
import { CategoriesService } from '../../core/services/api.services';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-category-form-dialog',
  templateUrl: './category-form-dialog.component.html',
  standalone: false,
})
export class CategoryFormDialogComponent {
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(CategoriesService);
  private readonly ref = inject(MatDialogRef<CategoryFormDialogComponent>);
  private readonly toast = inject(ToastService);
  readonly data = inject<Category | null>(MAT_DIALOG_DATA);
  loading = false;
  readonly form = this.fb.nonNullable.group({
    name: [this.data?.name ?? '', Validators.required],
    description: [this.data?.description ?? ''],
    icon: [this.data?.icon ?? 'category', Validators.required],
  });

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
      this.toast.success(this.data ? 'Catégorie mise à jour.' : 'Catégorie créée.');
      this.ref.close(true);
    });
  }
}
