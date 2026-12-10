import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { timeout } from 'rxjs/operators';
import { environment } from '../enviroments/environment.development';
import { Page, Recurso, TipoRecurso } from '../model';

@Injectable({
  providedIn: 'root'
})
export class RecursoService {
  private readonly baseUrl = environment.misionURL + '/recursos';
  private readonly REQUEST_TIMEOUT_MS = 10000;

  constructor(private http: HttpClient) {}

  listar(): Observable<Recurso[]> {
    return this.http
      .get<Recurso[]>(this.baseUrl, { withCredentials: true })
      .pipe(timeout(this.REQUEST_TIMEOUT_MS));
  }

  obtener(id: number): Observable<Recurso> {
    return this.http
      .get<Recurso>(`${this.baseUrl}/${id}`, { withCredentials: true })
      .pipe(timeout(this.REQUEST_TIMEOUT_MS));
  }

  // El id viaja dentro del body (POST/PUT sin id en la URL)
  crear(item: Recurso): Observable<Recurso> {
    return this.http
      .post<Recurso>(this.baseUrl, item, { withCredentials: true })
      .pipe(timeout(this.REQUEST_TIMEOUT_MS));
  }

  actualizar(item: Recurso): Observable<Recurso> {
    return this.http
      .put<Recurso>(this.baseUrl, item, { withCredentials: true })
      .pipe(timeout(this.REQUEST_TIMEOUT_MS));
  }

  eliminar(id: number): Observable<void> {
    return this.http
      .delete<void>(`${this.baseUrl}/${id}`, { withCredentials: true })
      .pipe(timeout(this.REQUEST_TIMEOUT_MS));
  }

  publicar(id: number): Observable<void> {
    return this.http
      .patch<void>(`${this.baseUrl}/${id}/publicar`, null, { withCredentials: true })
      .pipe(timeout(this.REQUEST_TIMEOUT_MS));
  }

  porIdioma(idiomaId: number): Observable<Recurso[]> {
    return this.http
      .get<Recurso[]>(`${this.baseUrl}/idioma/${idiomaId}`, { withCredentials: true })
      .pipe(timeout(this.REQUEST_TIMEOUT_MS));
  }

  porCategoria(categoriaId: number): Observable<Recurso[]> {
    return this.http
      .get<Recurso[]>(`${this.baseUrl}/categoria/${categoriaId}`, { withCredentials: true })
      .pipe(timeout(this.REQUEST_TIMEOUT_MS));
  }

  porTipo(tipoRecursoId: number): Observable<Recurso[]> {
    return this.http
      .get<Recurso[]>(`${this.baseUrl}/tipo/${tipoRecursoId}`, { withCredentials: true })
      .pipe(timeout(this.REQUEST_TIMEOUT_MS));
  }

  // GET /api/recursos/filtros (paginado)
  filtros(page = 0, size = 20, idiomaId?: number, categoriaId?: number, tipoRecursoId?: number): Observable<Page<Recurso>> {
    let params = new HttpParams().set('page', page).set('size', size);
    if (idiomaId != null) { params = params.set('idiomaId', idiomaId); }
    if (categoriaId != null) { params = params.set('categoriaId', categoriaId); }
    if (tipoRecursoId != null) { params = params.set('tipoRecursoId', tipoRecursoId); }
    return this.http
      .get<Page<Recurso>>(`${this.baseUrl}/filtros`, { params, withCredentials: true })
      .pipe(timeout(this.REQUEST_TIMEOUT_MS));
  }

  // Lo que ve el visitante: recursos PUBLICADOS de un idioma y tipo, en orden de creación.
  // (El backend hoy no filtra por estado, por eso se filtra acá.)
  publicados(idiomaId: number, claveTipo: string): Observable<Recurso[]> {
    return this.porIdioma(idiomaId).pipe(
      map(lista => lista
        .filter(r => r.estado === 'PUBLICADO' && this.esTipo(r.tipoRecurso, claveTipo))
        .sort((a, b) => (a.recursoId ?? 0) - (b.recursoId ?? 0)))
    );
  }

  private esTipo(tipo: TipoRecurso | undefined, clave: string): boolean {
    const nombre = (tipo?.tipoNombre ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    return nombre.includes(clave);
  }
}
