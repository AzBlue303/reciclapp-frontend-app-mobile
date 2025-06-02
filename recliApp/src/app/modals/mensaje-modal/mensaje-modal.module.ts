import { IonicModule } from '@ionic/angular';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MensajeModalComponent } from './mensaje-modal.component';

import { MensajeModalRoutingModule } from './mensaje-modal-routing.module';

@NgModule({
  imports: [
    IonicModule,
    CommonModule,
    FormsModule,
    MensajeModalRoutingModule
  ],
  declarations: [MensajeModalComponent],
  exports: [MensajeModalComponent]
})
export class MensajeModalModule {}
