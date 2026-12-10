import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { timeout } from 'rxjs/operators';
import { environment } from '../enviroments/environment.development';
import { PaisIdioma } from '../model';


@Injectable({
  providedIn: 'root'
})
export class PaisIdiomaService {
  private readonly baseUrl = environment.misionURL + '/paises-idiomas';
  private readonly REQUEST_TIMEOUT_MS = 10000;

  constructor(private http: HttpClient) {}

  listar(): Observable<PaisIdioma[]> {
    return this.http
      .get<PaisIdioma[]>(this.baseUrl, { withCredentials: true })
      .pipe(timeout(this.REQUEST_TIMEOUT_MS));
  }

  // El id viaja dentro del body (POST/PUT sin id en la URL)
  crear(item: PaisIdioma): Observable<PaisIdioma> {
    return this.http
      .post<PaisIdioma>(this.baseUrl, item, { withCredentials: true })
      .pipe(timeout(this.REQUEST_TIMEOUT_MS));
  }

  actualizar(item: PaisIdioma): Observable<PaisIdioma> {
    return this.http
      .put<PaisIdioma>(this.baseUrl, item, { withCredentials: true })
      .pipe(timeout(this.REQUEST_TIMEOUT_MS));
  }

  eliminar(id: number): Observable<void> {
    return this.http
      .delete<void>(`${this.baseUrl}/${id}`, { withCredentials: true })
      .pipe(timeout(this.REQUEST_TIMEOUT_MS));
  }

  // GET /api/paises-idiomas/pais/{paisId}: alimenta el paso 2 de la bienvenida
  porPais(paisId: number): Observable<PaisIdioma[]> {
    return this.http
      .get<PaisIdioma[]>(`${this.baseUrl}/pais/${paisId}`, { withCredentials: true })
      .pipe(timeout(this.REQUEST_TIMEOUT_MS));
  }
}
