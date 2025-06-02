import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TreeCardComponent } from './tree-card.component';

const routes: Routes = [
  {
    path: '',
    component: TreeCardComponent,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class TreeCardRoutingModule {}
