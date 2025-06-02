import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';

import { TreeModalComponent } from './tree-modal.component';

@NgModule({
  imports: [
    CommonModule,
    IonicModule
  ],
  declarations: [TreeModalComponent],
  exports: [TreeModalComponent] // Opcional, si quieres reutilizarlo en otros módulos
})
export class TreeModalModule {}