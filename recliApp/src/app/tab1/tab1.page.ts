import { Component, OnInit, AfterViewInit, OnDestroy } from '@angular/core';
import * as L from 'leaflet';
import { ContainerService } from '../services/container.service';

interface Point {
  id: number;
  name: string;
  lat: number;
  lng: number;
  status: 'vacio' | 'medio lleno' | 'lleno';
  lastUpdate?: string; // Tiempo de última actualización (por ejemplo, del sensor)
}

@Component({
  selector: 'app-tab1',
  templateUrl: 'tab1.page.html',
  styleUrls: ['tab1.page.scss'],
  standalone: false,
})
export class Tab1Page implements OnInit, AfterViewInit, OnDestroy {
  private map!: L.Map;
  private userMarker!: L.Marker;
  private pointMarkers: L.Marker[] = [];
  private userLocation: { lat: number; lng: number } = { lat: 0, lng: 0 };

  public locationStatus: string = 'Obteniendo ubicación...';
  public locationError: boolean = false;
  public isLoading: boolean = true;

  public points: Point[] = [];

  constructor(private containerService: ContainerService) {}

  ngOnInit(): void {
    this.getCurrentLocation();
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
      this.initMap();
    }, 100);
  }

  ngOnDestroy(): void {
    this.destroyMap();
  }

  private getCurrentLocation(): void {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          this.userLocation = {
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
          };
          this.locationStatus = 'Ubicación obtenida correctamente';
          this.locationError = false;
          this.loadPoints();
        },
        (err) => {
          console.error('Error obteniendo ubicación:', err);
          this.locationError = true;
          this.locationStatus =
            'Error obteniendo ubicación. Ubicación por defecto.';
          this.userLocation = { lat: -33.4489, lng: -70.6693 };
          this.loadPoints();
        }
      );
    } else {
      this.locationError = true;
      this.locationStatus = 'Geolocalización no soportada.';
      this.userLocation = { lat: -33.4489, lng: -70.6693 };
      this.loadPoints();
    }
  }

  // Aquí simulo carga de datos de contenedores + sensores
  private loadPoints(): void {
    this.isLoading = true;

    this.containerService
      .getNearbyContainers(this.userLocation.lat, this.userLocation.lng, 10000)
      .subscribe({
        next: (containers) => {
          this.points = containers.map((container) => {
            const [lat, lng] = container.location.coordinates;

            return {
              id: container.id,
              name: container.name,
              lat,
              lng,
              status: this.mapEstado(container.estado) as 'vacio' | 'medio lleno' | 'lleno', // mapear el estado del contenedor
              lastUpdate: this.getLastUpdateFromSensors(container.sensors), // opcional
            };
          });
          this.isLoading = false;
          this.initMap();
        },
        error: (err) => {
          console.error('Error al cargar contenedores:', err);
          this.isLoading = false;
          this.locationError = true;
          this.locationStatus = 'Error al cargar contenedores';
          this.initMap();
        },
      });
  }
  private getLastUpdateFromSensors(sensors: any): any {
    return sensors[0]?.lastUpdate ? new Date(sensors[0].lastUpdate).toLocaleString() : 'No disponible';
  }

  private mapEstado(estado: string): 'vacio' | 'medio lleno' | 'lleno' {
    switch (estado.toUpperCase()) {
      case 'VACIO':
      case 'FUNCIONANDO':
        return 'vacio';
      case 'MEDIO LLENO':
      case 'DETENIDO':
        return 'medio lleno';
      case 'LLENO':
      case 'FALLIDO':
        return 'lleno';
      default:
        return 'vacio'; // valor por defecto seguro
    }
  }

  private destroyMap(): void {
    if (this.map) {
      this.map.eachLayer((layer) => this.map.removeLayer(layer));
      this.map.off();
      this.map.remove();
    }
    this.pointMarkers = [];
    const mapContainer = document.getElementById('map');
    if (mapContainer) {
      mapContainer.innerHTML = '';
      mapContainer.className = 'map';
    }
  }

  private initMap(): void {
    const mapContainer = document.getElementById('map');
    if (!mapContainer) return;

    if (this.map) this.destroyMap();

    mapContainer.innerHTML = '';
    mapContainer.className = 'map';

    delete (L.Icon.Default.prototype as any)._getIconUrl;
    L.Icon.Default.mergeOptions({
      iconRetinaUrl:
        'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
      iconUrl:
        'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
      shadowUrl:
        'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
    });

    this.map = L.map('map', {
      center: [this.userLocation.lat, this.userLocation.lng],
      zoom: 13,
      zoomControl: true,
      attributionControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 19,
      minZoom: 1,
    }).addTo(this.map);

    this.addUserMarker();
    this.addPointMarkers();

    setTimeout(() => {
      this.map.invalidateSize();
    }, 250);
  }

  private addUserMarker(): void {
    if (this.userMarker) {
      this.map.removeLayer(this.userMarker);
    }

    const userIcon = L.divIcon({
      className: 'user-location-marker',
      html: '<div class="pulse"></div>',
      iconSize: [20, 20],
      iconAnchor: [10, 10],
    });

    this.userMarker = L.marker([this.userLocation.lat, this.userLocation.lng], {
      icon: userIcon,
    }).addTo(this.map);

    this.userMarker.bindPopup(`
      <strong>Tu ubicación</strong><br>
      Lat: ${this.userLocation.lat.toFixed(6)}<br>
      Lng: ${this.userLocation.lng.toFixed(6)}
    `);
  }

  private addPointMarkers(): void {
    this.pointMarkers.forEach((marker) => this.map.removeLayer(marker));
    this.pointMarkers = [];

    this.points.forEach((point) => {
      const marker = L.marker([point.lat, point.lng], {
        icon: L.divIcon({
          className: 'black-marker',
          html: `<div style="
            background-color: ${this.getStatusColor(point.status)};
            width: 25px;
            height: 25px;
            border-radius: 50%;
            border: 2px solid #fff;
            box-shadow: 0 2px 4px rgba(0,0,0,0.3);
          "></div>`,
          iconSize: [25, 25],
          iconAnchor: [12, 25],
        }),
      });

      marker.bindTooltip(
        `<strong>${point.name}</strong><br>Estado: ${point.status}`,
        {
          permanent: false,
          direction: 'top',
          offset: [0, -10],
          className: 'custom-tooltip',
        }
      );

      marker.bindPopup(`
        <div style="min-width: 220px; font-family: Arial, sans-serif;">
          <h3 style="margin:0 0 8px 0;">${point.name}</h3>
          <div><strong>Estado:</strong> <span style="color: ${this.getStatusColor(
            point.status
          )}">${point.status}</span></div>
          <div><strong>Última actualización:</strong> ${
            point.lastUpdate ?? 'No disponible'
          }</div>
          <div><strong>Lat:</strong> ${point.lat.toFixed(6)}</div>
          <div><strong>Lng:</strong> ${point.lng.toFixed(6)}</div>
        </div>
      `);

      marker.addTo(this.map);
      this.pointMarkers.push(marker);
    });
  }

  private getStatusColor(status: string): string {
    switch (status.toLowerCase()) {
      case 'vacio':
      case 'funcionando':
        return '#22c55e'; // verde
      case 'medio lleno':
      case 'detenido':
        return '#f59e0b'; // amarillo/naranja
      case 'lleno':
      case 'fallido':
        return '#ef4444'; // rojo
      default:
        return '#6b7280'; // gris
    }
  }
}
