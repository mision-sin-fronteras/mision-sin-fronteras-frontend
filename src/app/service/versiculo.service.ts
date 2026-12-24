import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { timeout } from 'rxjs/operators';
import { environment } from '../enviroments/environment.development';
import { GuardarVersiculoRequest, ResaltarRequest, VersiculoMarcado } from '../model/VersiculoMarcado';


@Injectable({
  providedIn: 'root'
})
export class VersiculoService {
  private readonly guardadosUrl = environment.misionURL + '/mi/versiculos-guardados';
  private readonly resaltadosUrl = environment.misionURL + '/mi/versiculos-resaltados';
  private readonly REQUEST_TIMEOUT_MS = 15000;

  constructor(private http: HttpClient) {}

  // ---------- guardados ----------
  guardados(libro?: string, capitulo?: number): Observable<VersiculoMarcado[]> {
    return this.http
      .get<VersiculoMarcado[]>(this.guardadosUrl, { params: this.filtro(libro, capitulo), withCredentials: true })
      .pipe(timeout(this.REQUEST_TIMEOUT_MS));
  }

  guardar(req: GuardarVersiculoRequest): Observable<VersiculoMarcado> {
    return this.http
      .post<VersiculoMarcado>(this.guardadosUrl, req, { withCredentials: true })
      .pipe(timeout(this.REQUEST_TIMEOUT_MS));
  }

  quitarGuardado(id: number): Observable<void> {
    return this.http
      .delete<void>(`${this.guardadosUrl}/${id}`, { withCredentials: true })
      .pipe(timeout(this.REQUEST_TIMEOUT_MS));
  }

  // ---------- resaltados ----------
  resaltados(libro?: string, capitulo?: number): Observable<VersiculoMarcado[]> {
    return this.http
      .get<VersiculoMarcado[]>(this.resaltadosUrl, { params: this.filtro(libro, capitulo), withCredentials: true })
      .pipe(timeout(this.REQUEST_TIMEOUT_MS));
  }

  resaltar(req: ResaltarRequest): Observable<VersiculoMarcado[]> {
    return this.http
      .put<VersiculoMarcado[]>(this.resaltadosUrl, req, { withCredentials: true })
      .pipe(timeout(this.REQUEST_TIMEOUT_MS));
  }

  // Quita el resaltado de esos versículos (en cualquier versión de la Biblia)
  quitarResaltados(libro: string, capitulo: number, versiculos: number[]): Observable<void> {
    const params = new HttpParams()
      .set('libro', libro)
      .set('capitulo', capitulo)
      .set('versiculos', versiculos.join(','));
    return this.http
      .delete<void>(this.resaltadosUrl, { params, withCredentials: true })
      .pipe(timeout(this.REQUEST_TIMEOUT_MS));
  }

  quitarResaltado(id: number): Observable<void> {
    return this.http
      .delete<void>(`${this.resaltadosUrl}/${id}`, { withCredentials: true })
      .pipe(timeout(this.REQUEST_TIMEOUT_MS));
  }

  private filtro(libro?: string, capitulo?: number): HttpParams {
    let params = new HttpParams();
    if (libro) { params = params.set('libro', libro); }
    if (capitulo != null) { params = params.set('capitulo', capitulo); }
    return params;
  }
}
