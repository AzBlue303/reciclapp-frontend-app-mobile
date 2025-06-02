import { Component } from '@angular/core';
import { ModalController } from '@ionic/angular';
import { TreeModalComponent } from './components/tree-modal/tree-modal.component';

@Component({
  selector: 'app-tab2',
  templateUrl: 'tab2.page.html',
  styleUrls: ['tab2.page.scss'],
  standalone: false
})
export class Tab2Page {
  activeSegment: 'store' | 'collection' = 'store'; // 👈 Para alternar vista

  coins = 1500;

  trees = [
    {
      id: 1,
      name: 'Roble',
      description: 'Árbol fuerte y longevo.',
      location: 'Bosques templados',
      price: '150',
      image: 'assets/images/tree1.png',
      unlocked: false
    },
    {
      id: 2,
      name: 'Pino',
      description: 'Crecimiento rápido.',
      location: 'Zonas frías',
      price: '100',
      image: 'assets/images/tree2.png',
      unlocked: true
    },
    {
      id: 3,
      name: 'Olivo',
      description: 'Resistente y antiguo.',
      location: 'Mediterráneo',
      price: '200',
      image: 'assets/images/tree2.png',
      unlocked: false
    }
  ];

  get treesToBuy() {
    return this.trees.filter(tree => !tree.unlocked);
  }

  get myCollection() {
    return this.trees.filter(tree => tree.unlocked);
  }

  constructor(private modalController: ModalController) {}

  async openTreeModal(tree: any) {
    const modal = await this.modalController.create({
      component: TreeModalComponent,
      componentProps: { tree }
    });

    await modal.present();
  }
}
