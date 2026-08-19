import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { timeout } from 'rxjs/operators';
import { environment } from '../enviroments/environment.development';

export interface UsuarioLogin {
  userName: string;
  password: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly baseUrl = environment.vcpRegisterURL + '/auth';
  private readonly REQUEST_TIMEOUT_MS = 10000; 

  constructor(private http: HttpClient) {}

  login(credentials: UsuarioLogin): Observable<any> {
    return this.http
      .post(`${this.baseUrl}/login`, credentials, { withCredentials: true })
      .pipe(timeout(this.REQUEST_TIMEOUT_MS));
  }

  registro(credentials: UsuarioLogin): Observable<any> {
    return this.http
      .post(`${this.baseUrl}/registro`, credentials, { withCredentials: true })
      .pipe(timeout(this.REQUEST_TIMEOUT_MS));
  }
}