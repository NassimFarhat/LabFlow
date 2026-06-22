import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { ReservationFormDialogComponent } from './reservation-form-dialog.component';
import { ReservationsComponent } from './reservations.component';
@NgModule({
  declarations: [ReservationsComponent, ReservationFormDialogComponent],
  imports: [SharedModule, RouterModule.forChild([{ path: '', component: ReservationsComponent }])],
})
export class ReservationsModule {}
