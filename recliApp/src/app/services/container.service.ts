import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment.prod';

interface LocationDTO {
  location: {
    type: 'Point';
    coordinates: [number, number]; // [lng, lat]
  };
  radius: number;
}

@Injectable({
  providedIn: 'root'
})
export class ContainerService {
  private apiUrl = `http://${environment.backendIp}:${environment.backendPort}/api/locations`;

  constructor(private http: HttpClient) {}

  /**
   * Obtiene contenedores cercanos a una ubicación
   * @param lat Latitud
   * @param lng Longitud
   * @param radius Radio en metros
   */
  getNearbyContainers(lat: number, lng: number, radius: number): Observable<any[]> {
    const body: LocationDTO = {
      location: {
        type: 'Point',
        coordinates: [lat, lng] // IMPORTANTE: orden [lat, lng]
      },
      radius
    };
    console.log('Obteniendo contenedores cercanos a:', body);
    console.log(this.http.post<any[]>(`${this.apiUrl}/nearby`, body))

    return this.http.post<any[]>(`${this.apiUrl}/nearby`, body);
  }
}