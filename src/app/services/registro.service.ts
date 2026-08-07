import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import {
  RegistroUsuarioRequest,
  RegistroUsuarioResponse,
} from '../models/registro.model';
import { environment } from '../enviroments/environment';

@Injectable({ providedIn: 'root' })
export class RegistroService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.vcpRegisterURL}`;

  registrarUsuario(
    payload: RegistroUsuarioRequest,
  ): Observable<RegistroUsuarioResponse> {
    return this.http.post<RegistroUsuarioResponse>(this.baseUrl + '/usuarios', payload);
  }
}
