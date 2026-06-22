import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { UserFormDialogComponent } from './user-form-dialog.component';
import { UsersComponent } from './users.component';
@NgModule({
  declarations: [UsersComponent, UserFormDialogComponent],
  imports: [SharedModule, RouterModule.forChild([{ path: '', component: UsersComponent }])],
})
export class UsersModule {}
