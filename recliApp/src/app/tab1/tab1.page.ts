// tab1.page.ts
import { Component, OnInit, AfterViewInit, OnDestroy } from '@angular/core';
import * as L from 'leaflet';

// Interfaz para los puntos
interface Point {
  id: number;
  name: string;
  lat: number;
  lng: number;
  status: 'vacio' | 'medio lleno' | 'lleno';
  lastUpdate?: string; // Nueva propiedad para la última actualización
}

@Component({
  selector: 'app-tab1',
  templateUrl: 'tab1.page.html',
  styleUrls: ['tab1.page.scss'],
  standalone: false
})
export class Tab1Page implements OnInit, AfterViewInit, OnDestroy {
  private map!: L.Map;
  private userMarker!: L.Marker;
  private pointMarkers: L.Marker[] = [];
  private userLocation: { lat: number; lng: number } = { lat: 0, lng: 0 };
  public locationStatus: string = 'Obteniendo ubicación...';
  public locationError: boolean = false;
  public isLoading: boolean = true;

  // Puntos hardcodeados con última actualización
  private points: Point[] = [
    {
      id: 1,
      name: 'Plaza Aníbal Pinto',
      lat: -38.7359,
      lng: -72.5904,
      status: 'vacio',
      lastUpdate: '14:30'
    },
    {
      id: 2,
      name: 'Mall Portal Temuco',
      lat: -38.7180,
      lng: -72.6050,
      status: 'medio lleno',
      lastUpdate: '13:45'
    },
    {
      id: 3,
      name: 'Universidad de La Frontera',
      lat: -38.7458,
      lng: -72.6064,
      status: 'lleno',
      lastUpdate: '15:20'
    },
    {
      id: 4,
      name: 'Estadio Germán Becker',
      lat: -38.7422,
      lng: -72.5834,
      status: 'vacio',
      lastUpdate: '12:15'
    },
    {
      id: 5,
      name: 'Mercado Municipal',
      lat: -38.7380,
      lng: -72.5890,
      status: 'medio lleno',
      lastUpdate: '16:00'
    },
    {
      id: 6,
      name: 'Hospital Hernán Henríquez',
      lat: -38.7290,
      lng: -72.5950,
      status: 'vacio',
      lastUpdate: '14:45'
    },
    {
      id: 7,
      name: 'Cerro Ñielol',
      lat: -38.7200,
      lng: -72.5800,
      status: 'lleno',
      lastUpdate: '11:30'
    }
  ];

  constructor() {}

  ngOnInit(): void {
    this.getCurrentLocation();
  }

  ngAfterViewInit(): void {
    // Inicializar el mapa después de que la vista esté lista
    setTimeout(() => {
      this.initMap();
    }, 100);
  }

  ngOnDestroy(): void {
    this.destroyMap();
  }

  private destroyMap(): void {
    try {
      if (this.map) {
        // Remover todos los layers y controles
        this.map.eachLayer((layer) => {
          this.map.removeLayer(layer);
        });
        
        // Remover event listeners
        this.map.off();
        
        // Remover el mapa
        this.map.remove();
        
        // Limpiar referencia
        this.map = null as any;
      }
      
      // Limpiar arrays de marcadores
      this.pointMarkers = [];
      
      // Limpiar el contenedor del mapa
      const mapContainer = document.getElementById('map');
      if (mapContainer) {
        mapContainer.innerHTML = '';
        mapContainer.className = 'map';
      }
    } catch (error) {
      console.warn('Error al destruir el mapa:', error);
    }
  }

  private getCurrentLocation(): void {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          this.userLocation = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          this.locationStatus = 'Ubicación obtenida correctamente';
          this.locationError = false;
          this.isLoading = false;
          
          if (this.map) {
            this.updateMapLocation();
          }
        },
        (error) => {
          console.error('Error obteniendo ubicación:', error);
          this.locationError = true;
          this.isLoading = false;
          
          // Ubicación por defecto (Santiago, Chile)
          this.userLocation = { lat: -33.4489, lng: -70.6693 };
          
          switch(error.code) {
            case error.PERMISSION_DENIED:
              this.locationStatus = 'Acceso a ubicación denegado. Mostrando ubicación por defecto.';
              break;
            case error.POSITION_UNAVAILABLE:
              this.locationStatus = 'Información de ubicación no disponible. Mostrando ubicación por defecto.';
              break;
            case error.TIMEOUT:
              this.locationStatus = 'Tiempo de espera agotado. Mostrando ubicación por defecto.';
              break;
            default:
              this.locationStatus = 'Error desconocido. Mostrando ubicación por defecto.';
              break;
          }
          
          if (this.map) {
            this.updateMapLocation();
          }
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 60000
        }
      );
    } else {
      this.locationError = true;
      this.isLoading = false;
      this.locationStatus = 'Geolocalización no soportada por este navegador';
      this.userLocation = { lat: -33.4489, lng: -70.6693 };
      
      if (this.map) {
        this.updateMapLocation();
      }
    }
  }

  private initMap(): void {
    try {
      const mapContainer = document.getElementById('map');
      if (!mapContainer) {
        console.error('Contenedor del mapa no encontrado');
        return;
      }

      if (this.map) {
        this.destroyMap();
      }

      mapContainer.innerHTML = '';
      mapContainer.className = 'map';

      // Configurar iconos por defecto de Leaflet
      delete (L.Icon.Default.prototype as any)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
        iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
        shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
      });

      this.map = L.map('map', {
        center: [this.userLocation.lat, this.userLocation.lng],
        zoom: 13,
        zoomControl: false,
        attributionControl: true
      });

      L.control.zoom({
        position: 'topright'
      }).addTo(this.map);

      const tileLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19,
        minZoom: 1
      });

      tileLayer.addTo(this.map);

      this.addUserMarker();
      this.addPointMarkers();

      setTimeout(() => {
        if (this.map) {
          this.map.invalidateSize();
        }
      }, 250);

    } catch (error) {
      console.error('Error inicializando el mapa:', error);
      this.locationStatus = 'Error al cargar el mapa';
      this.locationError = true;
    }
  }

  private updateMapLocation(): void {
    try {
      if (this.map) {
        this.map.setView([this.userLocation.lat, this.userLocation.lng], 13);
        
        if (this.userMarker) {
          this.userMarker.setLatLng([this.userLocation.lat, this.userLocation.lng]);
          this.userMarker.setPopupContent(`
            <div class="user-popup">
              <strong>Tu ubicación</strong><br>
              Lat: ${this.userLocation.lat.toFixed(6)}<br>
              Lng: ${this.userLocation.lng.toFixed(6)}
            </div>
          `);
        } else {
          this.addUserMarker();
        }
        
        setTimeout(() => {
          if (this.map) {
            this.map.invalidateSize();
          }
        }, 100);
      }
    } catch (error) {
      console.error('Error actualizando ubicación del mapa:', error);
    }
  }

  private addUserMarker(): void {
    try {
      if (this.userMarker) {
        this.map.removeLayer(this.userMarker);
      }

      const userIcon = L.divIcon({
        className: 'user-location-marker',
        html: '<div class="pulse"></div>',
        iconSize: [20, 20],
        iconAnchor: [10, 10]
      });

      this.userMarker = L.marker([this.userLocation.lat, this.userLocation.lng], {
        icon: userIcon
      }).addTo(this.map);

      this.userMarker.bindPopup(`
        <div class="user-popup">
          <strong>Tu ubicación</strong><br>
          Lat: ${this.userLocation.lat.toFixed(6)}<br>
          Lng: ${this.userLocation.lng.toFixed(6)}
        </div>
      `);
    } catch (error) {
      console.error('Error agregando marcador de usuario:', error);
    }
  }

  private addPointMarkers(): void {
    try {
      this.pointMarkers.forEach(marker => {
        if (this.map) {
          this.map.removeLayer(marker);
        }
      });
      this.pointMarkers = [];

      this.points.forEach(point => {
        const blackIcon = L.divIcon({
          className: 'black-marker',
          html: `
            <div class="black-marker-content" style="
              background-color: #000000;
              width: 25px;
              height: 25px;
              border-radius: 50% 50% 50% 0;
              transform: rotate(-45deg);
              border: 2px solid #fff;
              box-shadow: 0 2px 4px rgba(0,0,0,0.3);
            ">
              <div style="
                width: 8px;
                height: 8px;
                background-color: ${this.getStatusColor(point.status)};
                border-radius: 50%;
                position: absolute;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%) rotate(45deg);
              "></div>
            </div>
          `,
          iconSize: [25, 25],
          iconAnchor: [12, 25]
        });

        const marker = L.marker([point.lat, point.lng], {
          icon: blackIcon
        }).addTo(this.map);

        marker.bindTooltip(`
          <div class="point-tooltip" style="
            background: ${this.getStatusBackgroundColor(point.status)};
            color: white;
            padding: 8px 12px;
            border-radius: 4px;
            font-weight: bold;
            text-align: center;
            min-width: 100px;
          ">
            <div style="font-size: 14px; margin-bottom: 4px;">${point.name}</div>
            <div style="font-size: 12px; text-transform: uppercase;">
              ${this.getStatusText(point.status)}
            </div>
          </div>
        `, {
          permanent: false,
          direction: 'top',
          offset: [0, -10],
          className: 'custom-tooltip'
        });

        // Popup personalizado como tarjeta con estilo similar a la imagen
        marker.bindPopup(`
          <div class="custom-popup-card" style="
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            min-width: 200px;
            border-radius: 12px;
            overflow: hidden;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            border: none;
          ">
            <div class="popup-header" style="
              background: ${this.getStatusColor(point.status)};
              color: white;
              padding: 12px 16px;
              display: flex;
              align-items: center;
              gap: 8px;
            ">
              <div style="
                width: 8px;
                height: 8px;
                background: white;
                border-radius: 50%;
                flex-shrink: 0;
              "></div>
              <span style="
                font-weight: 600;
                font-size: 14px;
                color: white;
              ">${this.getLocationDisplayName(point.name)}</span>
            </div>
            <div class="popup-body" style="
              background: white;
              padding: 16px;
            ">
              <div style="
                margin-bottom: 12px;
              ">
                <div style="
                  font-size: 12px;
                  color: #666;
                  margin-bottom: 4px;
                ">Ubicación:</div>
                <div style="
                  font-size: 14px;
                  color: #333;
                  font-weight: 500;
                ">${point.name}</div>
              </div>
              
              <div style="
                margin-bottom: 12px;
              ">
                <div style="
                  font-size: 12px;
                  color: #666;
                  margin-bottom: 4px;
                ">Estado:</div>
                <div style="
                  font-size: 14px;
                  color: ${this.getStatusColor(point.status)};
                  font-weight: 600;
                  text-transform: capitalize;
                ">${this.getStatusText(point.status)}</div>
              </div>
              
              <div>
                <div style="
                  font-size: 12px;
                  color: #666;
                  margin-bottom: 4px;
                ">Última Actualización:</div>
                <div style="
                  font-size: 14px;
                  color: #333;
                  font-weight: 500;
                ">${point.lastUpdate || 'No disponible'}</div>
              </div>
            </div>
          </div>
        `, {
          className: 'custom-popup',
          closeButton: true,
          autoPan: true,
          maxWidth: 250,
          minWidth: 200
        });

        this.pointMarkers.push(marker);
      });

    } catch (error) {
      console.error('Error agregando marcadores de puntos:', error);
    }
  }

  private getStatusColor(status: string): string {
    switch (status) {
      case 'vacio': return '#22c55e';      // Verde
      case 'medio lleno': return '#f59e0b'; // Amarillo/Naranja
      case 'lleno': return '#ef4444';       // Rojo
      default: return '#6b7280';           // Gris
    }
  }

  private getStatusBackgroundColor(status: string): string {
    switch (status) {
      case 'vacio': return 'linear-gradient(135deg, #22c55e, #16a34a)';
      case 'medio lleno': return 'linear-gradient(135deg, #f59e0b, #d97706)';
      case 'lleno': return 'linear-gradient(135deg, #ef4444, #dc2626)';
      default: return 'linear-gradient(135deg, #6b7280, #4b5563)';
    }
  }

  private getStatusText(status: string): string {
    switch (status) {
      case 'vacio': return 'Vacío';
      case 'medio lleno': return 'Medio Lleno';
      case 'lleno': return 'Lleno';
      default: return 'Desconocido';
    }
  }

  // Método para obtener un nombre más corto para el header
  private getLocationDisplayName(fullName: string): string {
    // Simplificar nombres largos para el header
    const shortNames: { [key: string]: string } = {
      'Plaza Aníbal Pinto': 'Plaza Aníbal Pinto',
      'Mall Portal Temuco': 'Mall Portal',
      'Universidad de La Frontera': 'UFRO',
      'Estadio Germán Becker': 'Estadio G. Becker',
      'Mercado Municipal': 'Mercado Municipal',
      'Hospital Hernán Henríquez': 'Hospital H. Henríquez',
      'Cerro Ñielol': 'Cerro Ñielol'
    };
    
    return shortNames[fullName] || fullName;
  }

  public centerOnUser(): void {
    if (this.map && this.userLocation) {
      this.map.setView([this.userLocation.lat, this.userLocation.lng], 15);
    }
  }

  public refreshLocation(): void {
    this.isLoading = true;
    this.locationStatus = 'Actualizando ubicación...';
    this.getCurrentLocation();
  }

  public reinitializeMap(): void {
    this.isLoading = true;
    this.locationStatus = 'Reinicializando mapa...';
    
    this.destroyMap();
    
    setTimeout(() => {
      this.initMap();
      this.isLoading = false;
      this.locationStatus = this.locationError ? 
        'Mapa reinicializado con ubicación por defecto' : 
        'Mapa reinicializado correctamente';
    }, 200);
  }

  public getPoints(): Point[] {
    return this.points;
  }

  public centerOnPoint(pointId: number): void {
    const point = this.points.find(p => p.id === pointId);
    if (point && this.map) {
      this.map.setView([point.lat, point.lng], 16);
      
      const marker = this.pointMarkers.find(m => 
        m.getLatLng().lat === point.lat && m.getLatLng().lng === point.lng
      );
      if (marker) {
        marker.openPopup();
      }
    }
  }
}