
import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CanActivateFn, Router } from '@angular/router';
import { Observable, of } from 'rxjs';
import { catchError, tap, timeout } from 'rxjs/operators';
import { environment } from '../enviroments/environment.development';
import { LoginResponse } from '../model';

export interface UsuarioLogin {
    userName: string;
    password: string;
}

export interface UsuarioRegistro extends UsuarioLogin {
    email: string;
}

export interface SolicitarRecuperacion {
    email: string;
}

export interface RestablecerPassword {
    token: string;
    nuevaPassword: string;
}

export interface RespuestaRecuperacion {
    mensaje: string;
}


export const adminGuard: CanActivateFn = () => {
    const auth = inject(AuthService);
    const router = inject(Router);

    if (auth.isAdmin()) {
        return true;
    }

    return router.createUrlTree(['/login']);
};

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private readonly baseUrl = environment.misionURL + '/auth';
    private readonly REQUEST_TIMEOUT_MS = 10000;

    readonly token = signal<string | null>(localStorage.getItem('token'));
    readonly rol = signal<string | null>(localStorage.getItem('rol'));
    readonly userName = signal<string | null>(localStorage.getItem('userName'));

    readonly isLoggedIn = computed(() => !!this.rol());
    readonly isAdmin = computed(() => this.rol() === 'ADMIN');

    constructor(
        private http: HttpClient,
        private router: Router
    ) {}

    login(credentials: UsuarioLogin): Observable<LoginResponse> {
        return this.http
            .post<LoginResponse>(
                `${this.baseUrl}/login`,
                credentials,
                { withCredentials: true }
            )
            .pipe(
                timeout(this.REQUEST_TIMEOUT_MS),
                tap(r => {
                    this.token.set(r.token);
                    this.rol.set(r.rol);
                    this.userName.set(r.userName);

                    localStorage.setItem('token', r.token);
                    localStorage.setItem('rol', r.rol);
                    localStorage.setItem('userName', r.userName);
                })
            );
    }

    registro(credentials: UsuarioRegistro): Observable<LoginResponse> {
        return this.http
            .post<LoginResponse>(
                `${this.baseUrl}/registro`,
                credentials,
                { withCredentials: true }
            )
            .pipe(timeout(this.REQUEST_TIMEOUT_MS));
    }

    limpiar(): void {
        this.token.set(null);
        this.rol.set(null);
        this.userName.set(null);

        ['token', 'rol', 'userName'].forEach(k =>
            localStorage.removeItem(k)
        );
    }

    logout(): void {
        const base = environment.misionURL.replace(/\/api\/?$/, '');

        this.http
            .post(`${base}/logout`, null, { withCredentials: true })
            .pipe(
                timeout(this.REQUEST_TIMEOUT_MS),
                catchError(() => of(null))
            )
            .subscribe(() => {
                this.limpiar();
                this.router.navigate(['/home']);
            });
    }

solicitarRecuperacion(email: string): Observable<RespuestaRecuperacion> {
    return this.http
        .post<RespuestaRecuperacion>(
            `${this.baseUrl}/recuperar-password`,
            { email: email.trim().toLowerCase() }
        )
        .pipe(timeout(this.REQUEST_TIMEOUT_MS));
}

restablecerPassword(
    token: string,
    nuevaPassword: string
): Observable<RespuestaRecuperacion> {
    return this.http
        .post<RespuestaRecuperacion>(
            `${this.baseUrl}/restablecer-password`,
            { token, nuevaPassword }
        )
        .pipe(timeout(this.REQUEST_TIMEOUT_MS));
}

}
