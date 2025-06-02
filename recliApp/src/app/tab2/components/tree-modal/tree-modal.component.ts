// tree-modal.component.ts
import { Component, Input } from '@angular/core';
import { ModalController, ToastController } from '@ionic/angular';

@Component({
  selector: 'app-tree-modal',
  templateUrl: './tree-modal.component.html',
  styleUrls: ['./tree-modal.component.scss'],
  standalone:false
})
export class TreeModalComponent {

  @Input() tree: any; 
  
  constructor(
    private modalCtrl: ModalController,
    private toastController: ToastController
  ) {} 
  closeModal() {
    this.modalCtrl.dismiss(); // Cierra el modal
  }

  async buyTree() {
    this.tree.unlocked = true;
    this.tree.unlocked = true;

      // Mostrar mensaje emergente
      const toast = await this.toastController.create({
        message: `¡${this.tree.name} desbloqueado!`,
        duration: 3000, // Duración del mensaje (en milisegundos)
        position: 'top', // Posición del mensaje
        color: 'success' // Color del mensaje
      });
      await toast.present();

  }
}
