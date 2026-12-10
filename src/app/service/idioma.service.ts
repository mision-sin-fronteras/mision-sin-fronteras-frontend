import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { timeout } from 'rxjs/operators';
import { environment } from '../enviroments/environment.development';
import { Idioma } from '../model';
import { ImportacionIdiomas } from '../model/importacionIdiomas';



@Injectable({
  providedIn: 'root'
})
export class IdiomaService {
  private readonly baseUrl = environment.misionURL + '/idiomas';
  private readonly REQUEST_TIMEOUT_MS = 10000;
  private readonly IMPORT_TIMEOUT_MS = 60000;

  constructor(private http: HttpClient) {}

  listar(): Observable<Idioma[]> {
    return this.http
      .get<Idioma[]>(this.baseUrl, { withCredentials: true })
      .pipe(timeout(this.REQUEST_TIMEOUT_MS));
  }

  obtener(id: number): Observable<Idioma> {
    return this.http
      .get<Idioma>(`${this.baseUrl}/${id}`, { withCredentials: true })
      .pipe(timeout(this.REQUEST_TIMEOUT_MS));
  }

  // El id viaja dentro del body (POST/PUT sin id en la URL)
  crear(item: Idioma): Observable<Idioma> {
    return this.http
      .post<Idioma>(this.baseUrl, item, { withCredentials: true })
      .pipe(timeout(this.REQUEST_TIMEOUT_MS));
  }

  actualizar(item: Idioma): Observable<Idioma> {
    return this.http
      .put<Idioma>(this.baseUrl, item, { withCredentials: true })
      .pipe(timeout(this.REQUEST_TIMEOUT_MS));
  }

  desactivar(id: number): Observable<void> {
    return this.http
      .patch<void>(`${this.baseUrl}/${id}/desactivar`, null, { withCredentials: true })
      .pipe(timeout(this.REQUEST_TIMEOUT_MS));
  }

  // GET /api/idiomas/pais/{paisId} (solo idiomas activos)
  porPais(paisId: number): Observable<Idioma[]> {
    return this.http
      .get<Idioma[]>(`${this.baseUrl}/pais/${paisId}`, { withCredentials: true })
      .pipe(timeout(this.REQUEST_TIMEOUT_MS));
  }
    importar(): Observable<ImportacionIdiomas> {
    return this.http
      .post<ImportacionIdiomas>(`${this.baseUrl}/importar`, null, { withCredentials: true })
      .pipe(timeout(this.IMPORT_TIMEOUT_MS));
  }
}
