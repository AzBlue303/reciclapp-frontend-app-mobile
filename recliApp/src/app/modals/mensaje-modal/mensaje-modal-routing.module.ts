import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { MensajeModalComponent } from './mensaje-modal.component';

const routes: Routes = [
  {
    path: '',
    component: MensajeModalComponent,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class MensajeModalRoutingModule {}
