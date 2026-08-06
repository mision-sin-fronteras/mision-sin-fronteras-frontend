import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';

export interface Localidad {
  id: string;
  nombre: string;
}

interface LocalidadesResponse {
  localidades_censales: Localidad[];
}

@Injectable({ providedIn: 'root' })
export class LocalidadesService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl =
    'https://apis.datos.gob.ar/georef/api/localidades-censales';

  /**
   * @param nombreProvincia nombre exacto de la provincia (ej: "Córdoba").
   * HttpParams se encarga de codificar los caracteres especiales (ñ, í, ó, etc.)
   */
  getLocalidadesPorProvincia(nombreProvincia: string): Observable<Localidad[]> {
    const params = new HttpParams()
      .set('provincia', nombreProvincia)
      .set('campos', 'id,nombre')
      .set('max', '1000')
      .set('orden', 'nombre');

    return this.http
      .get<LocalidadesResponse>(this.baseUrl, { params })
      .pipe(map((res) => res.localidades_censales));
  }
}
