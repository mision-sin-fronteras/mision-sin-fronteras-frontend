import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { timeout } from 'rxjs/operators';
import { environment } from '../enviroments/environment.development';
import { Usuario } from '../model';


@Injectable({
  providedIn: 'root'
})
export class UsuarioService {
  private readonly baseUrl = environment.misionURL + '/usuarios';
  private readonly REQUEST_TIMEOUT_MS = 10000;

  constructor(private http: HttpClient) {}

  listar(): Observable<Usuario[]> {
    return this.http
      .get<Usuario[]>(this.baseUrl, { withCredentials: true })
      .pipe(timeout(this.REQUEST_TIMEOUT_MS));
  }

  obtener(id: number): Observable<Usuario> {
    return this.http
      .get<Usuario>(`${this.baseUrl}/${id}`, { withCredentials: true })
      .pipe(timeout(this.REQUEST_TIMEOUT_MS));
  }

  // El id viaja dentro del body (POST/PUT sin id en la URL)
  crear(item: Usuario): Observable<Usuario> {
    return this.http
      .post<Usuario>(this.baseUrl, item, { withCredentials: true })
      .pipe(timeout(this.REQUEST_TIMEOUT_MS));
  }

  actualizar(item: Usuario): Observable<Usuario> {
    return this.http
      .put<Usuario>(this.baseUrl, item, { withCredentials: true })
      .pipe(timeout(this.REQUEST_TIMEOUT_MS));
  }

  eliminar(id: number): Observable<Usuario> {
    return this.http
      .delete<Usuario>(`${this.baseUrl}/${id}`, { withCredentials: true })
      .pipe(timeout(this.REQUEST_TIMEOUT_MS));
  }

  porEmail(email: string): Observable<Usuario> {
    return this.http
      .get<Usuario>(`${this.baseUrl}/email/${encodeURIComponent(email)}`, { withCredentials: true })
      .pipe(timeout(this.REQUEST_TIMEOUT_MS));
  }
}
