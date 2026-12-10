import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { timeout } from 'rxjs/operators';
import { environment } from '../enviroments/environment.development';
import { TipoRecurso } from '../model';


@Injectable({
  providedIn: 'root'
})
export class TipoRecursoService {
  private readonly baseUrl = environment.misionURL + '/tipos-recursos';
  private readonly REQUEST_TIMEOUT_MS = 10000;

  constructor(private http: HttpClient) {}

  listar(): Observable<TipoRecurso[]> {
    return this.http
      .get<TipoRecurso[]>(this.baseUrl, { withCredentials: true })
      .pipe(timeout(this.REQUEST_TIMEOUT_MS));
  }

  obtener(id: number): Observable<TipoRecurso> {
    return this.http
      .get<TipoRecurso>(`${this.baseUrl}/${id}`, { withCredentials: true })
      .pipe(timeout(this.REQUEST_TIMEOUT_MS));
  }

  // El id viaja dentro del body (POST/PUT sin id en la URL)
  crear(item: TipoRecurso): Observable<TipoRecurso> {
    return this.http
      .post<TipoRecurso>(this.baseUrl, item, { withCredentials: true })
      .pipe(timeout(this.REQUEST_TIMEOUT_MS));
  }

  actualizar(item: TipoRecurso): Observable<TipoRecurso> {
    return this.http
      .put<TipoRecurso>(this.baseUrl, item, { withCredentials: true })
      .pipe(timeout(this.REQUEST_TIMEOUT_MS));
  }

  desactivar(id: number): Observable<void> {
    return this.http
      .patch<void>(`${this.baseUrl}/${id}/desactivar`, null, { withCredentials: true })
      .pipe(timeout(this.REQUEST_TIMEOUT_MS));
  }
}
