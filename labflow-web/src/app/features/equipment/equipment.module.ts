import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { EquipmentFormDialogComponent } from './equipment-form-dialog.component';
import { EquipmentComponent } from './equipment.component';
@NgModule({
  declarations: [EquipmentComponent, EquipmentFormDialogComponent],
  imports: [SharedModule, RouterModule.forChild([{ path: '', component: EquipmentComponent }])],
})
export class EquipmentModule {}
