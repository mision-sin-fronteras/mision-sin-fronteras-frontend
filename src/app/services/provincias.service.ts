import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';

export interface Provincia {
  id: string;
  nombre: string;
}

interface ProvinciasResponse {
  provincias: Provincia[];
}

@Injectable({ providedIn: 'root' })
export class ProvinciasService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'https://apis.datos.gob.ar/georef/api/provincias';

  getProvincias(): Observable<Provincia[]> {
    const params = new HttpParams()
      .set('campos', 'id,nombre')
      .set('orden', 'nombre');

    return this.http
      .get<ProvinciasResponse>(this.baseUrl, { params })
      .pipe(map((res) => res.provincias));
  }
}
