import { Component, inject, OnInit } from '@angular/core';
import { AbstractControl, FormBuilder, ValidationErrors, Validators } from '@angular/forms';
import { MatDialogRef } from '@angular/material/dialog';
import { finalize } from 'rxjs';
import { Equipment } from '../../core/models/equipment.model';
import { Member } from '../../core/models/member.model';
import {
  EquipmentService,
  MembersService,
  ReservationsService,
} from '../../core/services/api.services';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';

const endAfterStart = (group: AbstractControl): ValidationErrors | null => {
  const start = group.get('startDate')?.value;
  const end = group.get('endDate')?.value;
  if (!start || !end) return null;
  return new Date(end) > new Date(start) ? null : { endBeforeStart: true };
};

@Component({
  selector: 'app-reservation-form-dialog',
  templateUrl: './reservation-form-dialog.component.html',
  standalone: false,
})
export class ReservationFormDialogComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly equipmentService = inject(EquipmentService);
  private readonly membersService = inject(MembersService);
  private readonly service = inject(ReservationsService);
  private readonly ref = inject(MatDialogRef<ReservationFormDialogComponent>);
  private readonly toast = inject(ToastService);
  readonly auth = inject(AuthService);
  equipment: Equipment[] = [];
  members: Member[] = [];
  loading = false;
  readonly form = this.fb.nonNullable.group(
    {
      equipmentId: ['', Validators.required],
      memberId: ['', this.auth.isAdmin ? Validators.required : []],
      startDate: ['', Validators.required],
      endDate: ['', Validators.required],
      purpose: ['', Validators.required],
    },
    { validators: endAfterStart },
  );

  ngOnInit(): void {
    this.equipmentService
      .getAll(1, 100, '', { status: 'AVAILABLE' })
      .subscribe((response) => (this.equipment = response.data));
    if (this.auth.isAdmin) {
      this.membersService.getAll(1, 100).subscribe((response) => (this.members = response.data));
    }
  }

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
      memberId: raw.memberId || undefined,
    };
    this.loading = true;
    this.service
      .create(body)
      .pipe(finalize(() => (this.loading = false)))
      .subscribe(() => {
        this.toast.success('Demande de réservation envoyée.');
        this.ref.close(true);
      });
  }
}
