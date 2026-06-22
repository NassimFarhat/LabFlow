import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { MemberFormDialogComponent } from './member-form-dialog.component';
import { MembersComponent } from './members.component';
@NgModule({
  declarations: [MembersComponent, MemberFormDialogComponent],
  imports: [SharedModule, RouterModule.forChild([{ path: '', component: MembersComponent }])],
})
export class MembersModule {}
