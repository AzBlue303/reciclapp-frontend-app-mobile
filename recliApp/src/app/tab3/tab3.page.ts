import { Component } from '@angular/core';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { AlertController, NavController } from '@ionic/angular';

@Component({
  selector: 'app-tab3',
  templateUrl: './tab3.page.html',
  styleUrls: ['./tab3.page.scss'],
  standalone: false,
})
export class Tab3Page {
  constructor(
    private readonly alertCtrl: AlertController,
    private readonly navCtrl: NavController
  ) {}

  async takePhoto() {
    try {
      const photo = await Camera.getPhoto({
        quality: 80,
        resultType: CameraResultType.Base64,
        source: CameraSource.Camera
      });

      // Mostrar mensaje
      const alert = await this.alertCtrl.create({
        header: 'Foto tomada',
        message: '¡La foto fue capturada correctamente!',
        buttons: ['OK'],
      });
      await alert.present();

      // Redirigir a la pestaña 1
      this.navCtrl.navigateRoot('/tabs/tab1');

    } catch (error) {
      console.error('Error al tomar foto', error);
    }
  }
}
