import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { finalize } from 'rxjs';
import { Member } from '../../core/models/member.model';
import { User, UserRole } from '../../core/models/user.model';
import { MembersService, UsersService } from '../../core/services/api.services';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-user-form-dialog',
  templateUrl: './user-form-dialog.component.html',
  standalone: false,
})
export class UserFormDialogComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly users = inject(UsersService);
  private readonly membersService = inject(MembersService);
  private readonly ref = inject(MatDialogRef<UserFormDialogComponent>);
  private readonly toast = inject(ToastService);
  readonly data = inject<User | null>(MAT_DIALOG_DATA);
  members: Member[] = [];
  loading = false;
  readonly form = this.fb.nonNullable.group({
    firstName: [this.data?.firstName ?? '', Validators.required],
    lastName: [this.data?.lastName ?? '', Validators.required],
    email: [this.data?.email ?? '', [Validators.required, Validators.email]],
    password: ['', this.data ? [] : [Validators.required, Validators.minLength(8)]],
    role: [this.data?.role ?? UserRole.USER, Validators.required],
    memberId: [this.data?.member?.id ?? ''],
  });

  ngOnInit(): void {
    this.membersService.getAll(1, 100).subscribe((response) => (this.members = response.data));
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const raw = this.form.getRawValue();
    const body = {
      ...raw,
      password: raw.password || undefined,
      memberId: raw.memberId || undefined,
    };
    this.loading = true;
    const request = this.data ? this.users.update(this.data.id, body) : this.users.create(body);
    request.pipe(finalize(() => (this.loading = false))).subscribe(() => {
      this.toast.success(this.data ? 'Utilisateur mis à jour.' : 'Utilisateur créé.');
      this.ref.close(true);
    });
  }
}
