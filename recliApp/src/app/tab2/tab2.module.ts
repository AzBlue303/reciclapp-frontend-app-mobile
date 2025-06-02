import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { Tab2Page } from './tab2.page';
import { TreeCardComponent } from './components/tree-card/tree-card.component';
import { TreeModalModule } from './components/tree-modal/tree-modal.module';

@NgModule({
  imports: [
    CommonModule,
    IonicModule,
    RouterModule.forChild([
      {
        path: '',
        component: Tab2Page
      }
    ]),
    TreeModalModule,
    FormsModule
  ],
  declarations: [Tab2Page, TreeCardComponent],
  exports: []
})
export class Tab2PageModule {}