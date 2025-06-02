import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TreeModalComponent } from './tree-modal.component';

const routes: Routes = [
  {
    path: '',
    component: TreeModalComponent,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class TreeModalRoutingModule {}
