import { Component } from '@angular/core';
import { AlertController, NavController } from '@ionic/angular';
import { BarcodeScanner } from '@capacitor-community/barcode-scanner';
import { Storage } from '@ionic/storage-angular';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';

interface QRData {
  nombre: string;
  puntos: number;
}

@Component({
  selector: 'app-tab3',
  templateUrl: './tab3.page.html',
  styleUrls: ['./tab3.page.scss']
})
export class Tab3Page {
  coins: number = 0;
  scanHistory: any[] = [];
  isScanActive: boolean = false;

  constructor(
    private alertCtrl: AlertController,
    private navCtrl: NavController,
    private storage: Storage
  ) {
    this.initStorage();
  }

  async initStorage() {
    await this.storage.create();
    this.coins = (await this.storage.get('coins')) || 0;
    this.scanHistory = (await this.storage.get('scanHistory')) || [];
  }

  async scanQR() {
    try {
      const status = await BarcodeScanner.checkPermission({ force: true });
      
      if (status.denied) {
        this.showAlert('Permiso requerido', 'Debes habilitar los permisos de cámara en configuración');
        return;
      }

      this.isScanActive = true;
      document.body.classList.add('scanner-active');
      BarcodeScanner.hideBackground();
      
      const result = await BarcodeScanner.startScan();
      
      if (result.hasContent) {
        await this.processQR(result.content);
      }
    } catch (error) {
      console.error('Error:', error);
      this.stopScan();
    }
  }

  async processQR(qrContent: string) {
    this.stopScan();
    
    try {
      const qrData: QRData = JSON.parse(qrContent);
      
      if (!qrData.nombre || !qrData.puntos) {
        throw new Error('Estructura del QR inválida');
      }
      if (typeof qrData.puntos !== 'number' || qrData.puntos <= 0) {
        throw new Error('Los puntos deben ser un número positivo');
      }

      const scanRecord = {
        nombre: qrData.nombre,
        fecha: new Date().toLocaleString(),
        puntos: qrData.puntos
      };
      
      this.scanHistory.unshift(scanRecord);
      await this.storage.set('scanHistory', this.scanHistory);

      this.coins += qrData.puntos;
      await this.storage.set('coins', this.coins);

      this.showAlert(
        '¡Reciclaje registrado!', 
        `Puntos obtenidos: ${qrData.puntos}\nDe: ${qrData.nombre}\nTotal acumulado: ${this.coins}`
      );

    } catch (error) {
      console.error('Error procesando QR:', error);
      this.showAlert('QR inválido', 'El código QR no tiene el formato correcto. Debe contener: {"nombre":"...","puntos":...}');
    }
  }

  stopScan() {
    BarcodeScanner.showBackground();
    BarcodeScanner.stopScan();
    this.isScanActive = false;
    document.body.classList.remove('scanner-active');
  }

  async showAlert(header: string, message: string) {
    const alert = await this.alertCtrl.create({
      header,
      message,
      buttons: ['OK']
    });
    await alert.present();
  }

  async takePhoto() {
    try {
      await Camera.getPhoto({
        quality: 90,
        source: CameraSource.Camera,
        resultType: CameraResultType.Uri
      });
      this.showAlert('Foto', 'Foto del contenedor registrada');
    } catch (error) {
      console.log('Usuario canceló la foto');
    }
  }

  goToRewards() {
    this.navCtrl.navigateForward('/recompensas');
  }

  async clearHistory() {
    await this.storage.remove('scanHistory');
    this.scanHistory = [];
  }
}