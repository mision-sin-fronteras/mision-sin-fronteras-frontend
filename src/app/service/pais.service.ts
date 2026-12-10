import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { timeout } from 'rxjs/operators';
import { environment } from '../enviroments/environment.development';
import { Pais } from '../model';


@Injectable({
  providedIn: 'root'
})
export class PaisService {
  private readonly baseUrl = environment.misionURL + '/paises';
  private readonly REQUEST_TIMEOUT_MS = 10000;

  constructor(private http: HttpClient) {}

  listar(): Observable<Pais[]> {
    return this.http
      .get<Pais[]>(this.baseUrl, { withCredentials: true })
      .pipe(timeout(this.REQUEST_TIMEOUT_MS));
  }

  obtener(id: number): Observable<Pais> {
    return this.http
      .get<Pais>(`${this.baseUrl}/${id}`, { withCredentials: true })
      .pipe(timeout(this.REQUEST_TIMEOUT_MS));
  }

  // El id viaja dentro del body (POST/PUT sin id en la URL)
  crear(item: Pais): Observable<Pais> {
    return this.http
      .post<Pais>(this.baseUrl, item, { withCredentials: true })
      .pipe(timeout(this.REQUEST_TIMEOUT_MS));
  }

  actualizar(item: Pais): Observable<Pais> {
    return this.http
      .put<Pais>(this.baseUrl, item, { withCredentials: true })
      .pipe(timeout(this.REQUEST_TIMEOUT_MS));
  }

  desactivar(id: number): Observable<void> {
    return this.http
      .patch<void>(`${this.baseUrl}/${id}/desactivar`, null, { withCredentials: true })
      .pipe(timeout(this.REQUEST_TIMEOUT_MS));
  }
}
