import { Component, inject } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { finalize } from 'rxjs';
import { Member, MemberStatus, MemberType } from '../../core/models/member.model';
import { MembersService } from '../../core/services/api.services';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-member-form-dialog',
  templateUrl: './member-form-dialog.component.html',
  standalone: false,
})
export class MemberFormDialogComponent {
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(MembersService);
  private readonly ref = inject(MatDialogRef<MemberFormDialogComponent>);
  private readonly toast = inject(ToastService);
  readonly data = inject<Member | null>(MAT_DIALOG_DATA);
  readonly types = Object.values(MemberType);
  readonly statuses = Object.values(MemberStatus);
  loading = false;
  readonly form = this.fb.nonNullable.group({
    cin: [this.data?.cin ?? '', [Validators.required, Validators.minLength(8)]],
    firstName: [this.data?.firstName ?? '', Validators.required],
    lastName: [this.data?.lastName ?? '', Validators.required],
    email: [this.data?.email ?? '', [Validators.required, Validators.email]],
    phone: [this.data?.phone ?? ''],
    type: [this.data?.type ?? MemberType.STUDENT, Validators.required],
    status: [this.data?.status ?? MemberStatus.ACTIVE, Validators.required],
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
      this.toast.success(this.data ? 'Membre mis à jour.' : 'Membre créé.');
      this.ref.close(true);
    });
  }
}
