import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { timeout } from 'rxjs/operators';
import { environment } from '../enviroments/environment.development';
import { LibroBiblico } from '../model/LibroBiblico';
import { CapituloBiblico, CapituloResumen } from '../model/CapituloBiblico';
import { SincronizacionTraducciones } from '../model/SincronizaciónTraducciones';

// Función global que define el script de FUMS (ver index.html)
declare global {
  interface Window {
    fums?: (...args: unknown[]) => void;
  }
}

@Injectable({
  providedIn: 'root'
})
export class BibliaService {
  private readonly baseUrl = environment.misionURL + '/biblias';
  private readonly REQUEST_TIMEOUT_MS = 30000;
  private readonly SYNC_TIMEOUT_MS = 120000;

  constructor(private http: HttpClient) {}

  // GET /api/biblias/{bibliaId}/libros
  libros(bibliaId: string): Observable<LibroBiblico[]> {
    return this.http
      .get<LibroBiblico[]>(`${this.baseUrl}/${bibliaId}/libros`, { withCredentials: true })
      .pipe(timeout(this.REQUEST_TIMEOUT_MS));
  }

  // GET /api/biblias/{bibliaId}/libros/{libroId}/capitulos
  capitulos(bibliaId: string, libroId: string): Observable<CapituloResumen[]> {
    return this.http
      .get<CapituloResumen[]>(`${this.baseUrl}/${bibliaId}/libros/${libroId}/capitulos`, { withCredentials: true })
      .pipe(timeout(this.REQUEST_TIMEOUT_MS));
  }

  // GET /api/biblias/{bibliaId}/capitulos/{capituloId}
  capitulo(bibliaId: string, capituloId: string): Observable<CapituloBiblico> {
    return this.http
      .get<CapituloBiblico>(`${this.baseUrl}/${bibliaId}/capitulos/${capituloId}`, { withCredentials: true })
      .pipe(timeout(this.REQUEST_TIMEOUT_MS));
  }

  // POST /api/biblias/sincronizar (administración)
  sincronizar(): Observable<SincronizacionTraducciones> {
    return this.http
      .post<SincronizacionTraducciones>(`${this.baseUrl}/sincronizar`, null, { withCredentials: true })
      .pipe(timeout(this.SYNC_TIMEOUT_MS));
  }

  // FUMS: API.Bible exige reportar cada capítulo mostrado en una web
  reportarFums(token?: string): void {
    if (token && window.fums) {
      window.fums('trackView', token);
    }
  }
}