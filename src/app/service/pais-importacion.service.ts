import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { timeout } from 'rxjs/operators';
import { environment } from '../enviroments/environment.development';
import { ImportacionPaises } from '../model/ImportacionPaises';


@Injectable({
  providedIn: 'root'
})
export class PaisImportacionService {
  private readonly baseUrl = environment.misionURL + '/paises';
  // La importación recorre unos 250 países, así que lleva más tiempo que un GET normal
  private readonly REQUEST_TIMEOUT_MS = 60000;

  constructor(private http: HttpClient) {}

  // POST /api/paises/importar (sin body)
  importar(): Observable<ImportacionPaises> {
    return this.http
      .post<ImportacionPaises>(`${this.baseUrl}/importar`, null, { withCredentials: true })
      .pipe(timeout(this.REQUEST_TIMEOUT_MS));
  }
}