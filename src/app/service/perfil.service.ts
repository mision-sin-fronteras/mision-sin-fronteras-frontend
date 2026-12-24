import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { timeout } from 'rxjs/operators';
import { environment } from '../enviroments/environment.development';
import { PerfilActualizar, PerfilUsuario } from '../model/PerfilUsuario';


@Injectable({
  providedIn: 'root'
})
export class PerfilService {
  private readonly baseUrl = environment.misionURL + '/mi/perfil';
  private readonly REQUEST_TIMEOUT_MS = 10000;
  private readonly UPLOAD_TIMEOUT_MS = 60000;

  constructor(private http: HttpClient) {}

  obtener(): Observable<PerfilUsuario> {
    return this.http
      .get<PerfilUsuario>(this.baseUrl, { withCredentials: true })
      .pipe(timeout(this.REQUEST_TIMEOUT_MS));
  }

  actualizar(datos: PerfilActualizar): Observable<PerfilUsuario> {
    return this.http
      .put<PerfilUsuario>(this.baseUrl, datos, { withCredentials: true })
      .pipe(timeout(this.REQUEST_TIMEOUT_MS));
  }

  // POST /api/mi/perfil/foto (multipart, campo "archivo")
  subirFoto(archivo: File): Observable<PerfilUsuario> {
    const formulario = new FormData();
    formulario.append('archivo', archivo);
    return this.http
      .post<PerfilUsuario>(`${this.baseUrl}/foto`, formulario, { withCredentials: true })
      .pipe(timeout(this.UPLOAD_TIMEOUT_MS));
  }

  // La foto se sirve desde un endpoint público con nombre de archivo no adivinable
  urlFoto(nombre?: string): string {
    return nombre ? `${environment.misionURL}/perfiles/foto/${encodeURIComponent(nombre)}` : '';
  }
}
