import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap, timeout } from 'rxjs/operators';
import { environment } from '../enviroments/environment.development';
import { PreferenciasLectura } from '../model/PreferenciasLectura';


export const PREFERENCIAS_POR_DEFECTO: PreferenciasLectura = {
  colorResaltado: '#B388E3',
  colorPalabrasJesus: '#E57373',
  palabrasJesusActivadas: false,
  tamanoLetra: 21,
  interlineado: 1.7,
  versionPredeterminadaId: null,
  notasPiePagina: true,
  barraAudio: true,
};

// Guarda las preferencias de lectura del usuario y las comparte con todas las pantallas
@Injectable({
  providedIn: 'root'
})
export class PreferenciasService {
  private readonly baseUrl = environment.misionURL + '/mi/preferencias-lectura';
  private readonly REQUEST_TIMEOUT_MS = 10000;

  readonly prefs = signal<PreferenciasLectura>(PREFERENCIAS_POR_DEFECTO);

  constructor(private http: HttpClient) {}

  obtener(): Observable<PreferenciasLectura> {
    return this.http
      .get<PreferenciasLectura>(this.baseUrl, { withCredentials: true })
      .pipe(timeout(this.REQUEST_TIMEOUT_MS), tap(p => this.prefs.set(p)));
  }

  guardar(preferencias: PreferenciasLectura): Observable<PreferenciasLectura> {
    this.prefs.set(preferencias); // se ve el cambio al instante
    return this.http
      .put<PreferenciasLectura>(this.baseUrl, preferencias, { withCredentials: true })
      .pipe(timeout(this.REQUEST_TIMEOUT_MS), tap(p => this.prefs.set(p)));
  }
}
