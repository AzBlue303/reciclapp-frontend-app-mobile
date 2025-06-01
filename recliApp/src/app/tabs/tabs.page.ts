import { Component } from '@angular/core';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { NavController, ModalController } from '@ionic/angular';
import { MensajeModalComponent } from '../modals/mensaje-modal/mensaje-modal.component';

@Component({
  selector: 'app-tabs',
  templateUrl: 'tabs.page.html',
  styleUrls: ['tabs.page.scss'],
  standalone: false,
})
export class TabsPage {

  constructor(private navCtrl: NavController, private modalCtrl: ModalController) {}

  async abrirCamara() {
    try {
      const photo = await Camera.getPhoto({
        resultType: CameraResultType.Base64,
        source: CameraSource.Camera,
        quality: 90
      });

      console.log('Foto base64:', photo.base64String);

      // Abrir modal en vez de alert
      const modal = await this.modalCtrl.create({
        component: MensajeModalComponent
      });

      await modal.present();

      // Esperar que el modal se cierre
      await modal.onDidDismiss();

      // Volver a tab1 después de cerrar modal
      this.navCtrl.navigateRoot('/tabs/tab1');

    } catch (error) {
      console.error('Error al abrir la cámara:', error);
    }
  }
}
