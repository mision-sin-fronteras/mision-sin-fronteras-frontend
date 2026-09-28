import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { UsuarioDTO, UsuarioFiltro } from '../models/usuario.model';
import { PageResponse } from '../models/page.model';
import { environment } from '../enviroments/environment';

@Injectable({
  providedIn: 'root'
})
export class UsuarioAdminService {
  private readonly baseUrl = environment.vcpRegisterURL + '/usuarios';

  constructor(private http: HttpClient) {}

  findAll(
    filtro: UsuarioFiltro,
    page: number = 0,
    size: number = 10,
    sort?: string
  ): Observable<PageResponse<UsuarioDTO>> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());

    if (filtro.nombreCompleto) params = params.set('nombreCompleto', filtro.nombreCompleto);
    if (filtro.dni) params = params.set('dni', filtro.dni.toString());
    if (filtro.localidad) params = params.set('localidad', filtro.localidad);
    if (filtro.estado) params = params.set('estado', filtro.estado);
    if (filtro.sort) params = params.set('sort', filtro.sort);
    if (filtro.fechaDesde) params = params.set('fechaDesde', filtro.fechaDesde);
    if (filtro.fechaHasta) params = params.set('fechaHasta', filtro.fechaHasta);

    return this.http.get<PageResponse<UsuarioDTO>>(this.baseUrl, {
      params,
      withCredentials: true
    });
  }

  acreditar(transaccionUuid: string): Observable<void> {
    return this.http.patch<void>(
      `${this.baseUrl}/${transaccionUuid}/pago`,
      {},
      { withCredentials: true }
    );
  }

  eliminar(id: number): Observable<UsuarioDTO> {
    return this.http.delete<UsuarioDTO>(`${this.baseUrl}/${id}`, {
      withCredentials: true
    });
  }

  exportarExcel(): Observable<Blob> {
    let params = new HttpParams();

    return this.http.get(`${this.baseUrl}/exportar`, {
      params,
      responseType: 'blob', 
      withCredentials: true
    });
  }
}