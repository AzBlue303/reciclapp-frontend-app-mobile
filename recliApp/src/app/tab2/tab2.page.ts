import { Component, OnInit } from '@angular/core';
import { ModalController } from '@ionic/angular';
import { TreeModalComponent } from './components/tree-modal/tree-modal.component';
import { TreesService, Tree } from '../services/trees.service'; 

@Component({
  selector: 'app-tab2',
  templateUrl: 'tab2.page.html',
  styleUrls: ['tab2.page.scss'],
  standalone: false
})

export class Tab2Page implements OnInit {
  activeSegment: 'store' | 'collection' = 'store';
  coins = 1500;
  trees: Tree[] = [];
  loadingTrees = true; 

  constructor(
    private modalController: ModalController,
    private treesService: TreesService
  ) {}

  ngOnInit() {
    this.loadTrees();
  }

  loadTrees() {
    this.loadingTrees = true; // ← Inicia la carga

    this.treesService.getTrees().subscribe({
      next: (fetchedTrees) => {
        this.trees = fetchedTrees;
        console.log('Árboles cargados:', this.trees); // ← Imprimimos en consola
        this.loadingTrees = false; // ← Finaliza la carga
      },
      error: (err) => {
        console.error('Error al cargar árboles:', err);
        this.loadingTrees = false;
        alert('No se pudieron cargar los árboles. Verifica tu conexión.');
      }
    });
  }

  get treesToBuy() {
    return this.trees.filter(tree => !tree.unlocked);
  }

  get myCollection() {
    return this.trees.filter(tree => tree.unlocked);
  }

  async openTreeModal(tree: Tree) {
    const modal = await this.modalController.create({
      component: TreeModalComponent,
      componentProps: { tree }
    });

    await modal.present();
  }

  buyTree(tree: Tree) {
    const price = parseInt(tree.price, 10);
    if (this.coins >= price) {
      this.coins -= price;
      tree.unlocked = true;
    } else {
      alert('No tienes suficientes monedas');
    }
  }
}