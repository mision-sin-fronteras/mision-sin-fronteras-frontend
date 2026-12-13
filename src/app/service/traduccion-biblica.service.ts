import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { timeout } from 'rxjs/operators';
import { environment } from '../enviroments/environment.development';
import { TraduccionBiblica } from '../model';
import { SincronizacionTraducciones } from '../model/SincronizaciónTraducciones';


@Injectable({
  providedIn: 'root'
})
export class TraduccionBiblicaService {
  private readonly baseUrl = environment.misionURL + '/traducciones-biblicas';
  private readonly REQUEST_TIMEOUT_MS = 10000;

  constructor(private http: HttpClient) {}

  listar(): Observable<TraduccionBiblica[]> {
    return this.http
      .get<TraduccionBiblica[]>(this.baseUrl, { withCredentials: true })
      .pipe(timeout(this.REQUEST_TIMEOUT_MS));
  }

  obtener(id: number): Observable<TraduccionBiblica> {
    return this.http
      .get<TraduccionBiblica>(`${this.baseUrl}/${id}`, { withCredentials: true })
      .pipe(timeout(this.REQUEST_TIMEOUT_MS));
  }

  // El id viaja dentro del body (POST/PUT sin id en la URL)
  crear(item: TraduccionBiblica): Observable<TraduccionBiblica> {
    return this.http
      .post<TraduccionBiblica>(this.baseUrl, item, { withCredentials: true })
      .pipe(timeout(this.REQUEST_TIMEOUT_MS));
  }

  actualizar(item: TraduccionBiblica): Observable<TraduccionBiblica> {
    return this.http
      .put<TraduccionBiblica>(this.baseUrl, item, { withCredentials: true })
      .pipe(timeout(this.REQUEST_TIMEOUT_MS));
  }

  desactivar(id: number): Observable<void> {
    return this.http
      .patch<void>(`${this.baseUrl}/${id}/desactivar`, null, { withCredentials: true })
      .pipe(timeout(this.REQUEST_TIMEOUT_MS));
  }

  porIdioma(idiomaId: number): Observable<TraduccionBiblica[]> {
    return this.http
      .get<TraduccionBiblica[]>(`${this.baseUrl}/idioma/${idiomaId}`, { withCredentials: true })
      .pipe(timeout(this.REQUEST_TIMEOUT_MS));
  }
  sincronizar(): Observable<SincronizacionTraducciones> {
  return this.http
    .post<SincronizacionTraducciones>(
      environment.misionURL + '/biblias/sincronizar',
      {},
      { withCredentials: true }
    )
    .pipe(timeout(this.REQUEST_TIMEOUT_MS));
}
}
