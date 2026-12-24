import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { timeout } from 'rxjs/operators';
import { environment } from '../enviroments/environment.development';
import { LibroBiblico } from '../model/LibroBiblico';
import { CapituloBiblico, CapituloResumen } from '../model/CapituloBiblico';
import { PasajeBiblico } from '../model/PasajeBiblico';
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

  // GET /api/biblias/{bibliaId}/pasajes/{pasajeId}  (ej. JHN.1.12-JHN.1.13), texto plano
  pasaje(bibliaId: string, pasajeId: string): Observable<PasajeBiblico> {
    return this.http
      .get<PasajeBiblico>(`${this.baseUrl}/${bibliaId}/pasajes/${pasajeId}`, { withCredentials: true })
      .pipe(timeout(this.REQUEST_TIMEOUT_MS));
  }

  // POST /api/biblias/sincronizar (administración)
  sincronizar(): Observable<SincronizacionTraducciones> {
    return this.http
      .post<SincronizacionTraducciones>(`${this.baseUrl}/sincronizar`, null, { withCredentials: true })
      .pipe(timeout(this.SYNC_TIMEOUT_MS));
  }

  // Audio Bibles: endpoints agregados en el backend Spring Boot.
  audiosDisponibles(idioma = 'spa'): Observable<AudioBiblia[]> {
    return this.http.get<AudioBiblia[]>(`${this.baseUrl}/audio/disponibles`, { params: { idioma }, withCredentials: true }).pipe(timeout(this.REQUEST_TIMEOUT_MS));
  }

  librosAudio(audioBibliaId: string): Observable<LibroBiblico[]> {
    return this.http.get<LibroBiblico[]>(`${this.baseUrl}/audio/${audioBibliaId}/libros`, { withCredentials: true }).pipe(timeout(this.REQUEST_TIMEOUT_MS));
  }

  capitulosAudio(audioBibliaId: string, libroId: string): Observable<CapituloResumen[]> {
    return this.http.get<CapituloResumen[]>(`${this.baseUrl}/audio/${audioBibliaId}/libros/${libroId}/capitulos`, { withCredentials: true }).pipe(timeout(this.REQUEST_TIMEOUT_MS));
  }

  capituloAudio(audioBibliaId: string, capituloId: string): Observable<AudioCapitulo> {
    return this.http.get<AudioCapitulo>(`${this.baseUrl}/audio/${audioBibliaId}/capitulos/${capituloId}`, { params: { incluirTimecodes: true }, withCredentials: true }).pipe(timeout(this.REQUEST_TIMEOUT_MS));
  }

  // FUMS: API.Bible exige reportar cada capítulo o pasaje mostrado en una web
  reportarFums(token?: string): void {
    if (token && window.fums) {
      window.fums('trackView', token);
    }
  }
}

export interface AudioBiblia { id: string; name?: string; nameLocal?: string; abbreviation?: string; abbreviationLocal?: string; copyright?: string; features?: { timecodes?: boolean; recordingStyle?: string }; }
export interface AudioCapitulo { id: string; resourceUrl: string; reference?: string; timecodes?: { start: string; end: string; verseId: string }[]; expiresAt?: number; }
