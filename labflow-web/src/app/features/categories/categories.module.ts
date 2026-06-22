import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { CategoriesComponent } from './categories.component';
import { CategoryFormDialogComponent } from './category-form-dialog.component';
@NgModule({
  declarations: [CategoriesComponent, CategoryFormDialogComponent],
  imports: [SharedModule, RouterModule.forChild([{ path: '', component: CategoriesComponent }])],
})
export class CategoriesModule {}
