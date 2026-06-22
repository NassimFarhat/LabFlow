import { Component, inject } from '@angular/core';
import { AbstractControl, FormBuilder, ValidationErrors, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { finalize } from 'rxjs';
import { EventStatus, LabEvent } from '../../core/models/event.model';
import { EventsService } from '../../core/services/api.services';
import { ToastService } from '../../core/services/toast.service';

const localDateTime = (value?: string): string =>
  value ? new Date(value).toISOString().slice(0, 16) : '';

const endAfterStart = (group: AbstractControl): ValidationErrors | null => {
  const start = group.get('startDate')?.value;
  const end = group.get('endDate')?.value;
  if (!start || !end) return null;
  return new Date(end) > new Date(start) ? null : { endBeforeStart: true };
};

@Component({
  selector: 'app-event-form-dialog',
  templateUrl: './event-form-dialog.component.html',
  standalone: false,
})
export class EventFormDialogComponent {
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(EventsService);
  private readonly toast = inject(ToastService);
  private readonly ref = inject(MatDialogRef<EventFormDialogComponent>);
  readonly data = inject<LabEvent | null>(MAT_DIALOG_DATA);
  loading = false;
  readonly form = this.fb.nonNullable.group(
    {
      title: [this.data?.title ?? '', Validators.required],
      description: [this.data?.description ?? '', Validators.required],
      startDate: [localDateTime(this.data?.startDate), Validators.required],
      endDate: [localDateTime(this.data?.endDate), Validators.required],
      location: [this.data?.location ?? '', Validators.required],
      capacity: [this.data?.capacity ?? 20, [Validators.required, Validators.min(1)]],
      status: [this.data?.status ?? EventStatus.PLANNED, Validators.required],
    },
    { validators: endAfterStart },
  );

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const raw = this.form.getRawValue();
    const body = {
      ...raw,
      startDate: new Date(raw.startDate).toISOString(),
      endDate: new Date(raw.endDate).toISOString(),
    };
    this.loading = true;
    const request = this.data ? this.service.update(this.data.id, body) : this.service.create(body);
    request
      .pipe(finalize(() => (this.loading = false)))
      .subscribe(() => {
        this.toast.success(this.data ? 'Événement mis à jour.' : 'Événement créé.');
        this.ref.close(true);
      });
  }
}
