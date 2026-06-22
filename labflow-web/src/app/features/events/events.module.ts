import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { EventFormDialogComponent } from './event-form-dialog.component';
import { EventsComponent } from './events.component';
@NgModule({
  declarations: [EventsComponent, EventFormDialogComponent],
  imports: [SharedModule, RouterModule.forChild([{ path: '', component: EventsComponent }])],
})
export class EventsModule {}
