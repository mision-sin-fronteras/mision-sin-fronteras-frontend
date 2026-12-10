import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { timeout } from 'rxjs/operators';
import { environment } from '../enviroments/environment.development';
import { Categoria } from '../model';


@Injectable({
  providedIn: 'root'
})
export class CategoriaService {
  private readonly baseUrl = environment.misionURL + '/categorias';
  private readonly REQUEST_TIMEOUT_MS = 10000;

  constructor(private http: HttpClient) {}

  listar(): Observable<Categoria[]> {
    return this.http
      .get<Categoria[]>(this.baseUrl, { withCredentials: true })
      .pipe(timeout(this.REQUEST_TIMEOUT_MS));
  }

  obtener(id: number): Observable<Categoria> {
    return this.http
      .get<Categoria>(`${this.baseUrl}/${id}`, { withCredentials: true })
      .pipe(timeout(this.REQUEST_TIMEOUT_MS));
  }

  // El id viaja dentro del body (POST/PUT sin id en la URL)
  crear(item: Categoria): Observable<Categoria> {
    return this.http
      .post<Categoria>(this.baseUrl, item, { withCredentials: true })
      .pipe(timeout(this.REQUEST_TIMEOUT_MS));
  }

  actualizar(item: Categoria): Observable<Categoria> {
    return this.http
      .put<Categoria>(this.baseUrl, item, { withCredentials: true })
      .pipe(timeout(this.REQUEST_TIMEOUT_MS));
  }

  desactivar(id: number): Observable<void> {
    return this.http
      .patch<void>(`${this.baseUrl}/${id}/desactivar`, null, { withCredentials: true })
      .pipe(timeout(this.REQUEST_TIMEOUT_MS));
  }
}
