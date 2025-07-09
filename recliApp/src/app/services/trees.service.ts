import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface Tree {
  id: number;
  name: string;
  description: string;
  location: string;
  price: string;
  image: string | null;
  unlocked: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class TreesService {

  private readonly API_URL = '/api/api/v1/plants';
  private readonly TOKEN = '5E0uduZky-OdjsRjwz4hh6GBoM_rkRsqK7JGx0cJkcY'; 

  constructor(private http: HttpClient) {}

  getTrees(): Observable<Tree[]> {
    return this.http.get(`${this.API_URL}?token=${this.TOKEN}&page=1`).pipe(
      map((res: any) => res.data.slice(0, 30)),
      map(data =>
        data.map((tree: any) => ({
          id: tree.id,
          name: tree.common_name || tree.scientific_name,
          description: `Árbol de la especie ${tree.scientific_name}`,
          location: 'Bosque desconocido',
          price: (Math.floor(Math.random() * 200) + 50).toString(),
          image: tree.image_url || null,
          unlocked: false
        }))
      )
    );
  }
}