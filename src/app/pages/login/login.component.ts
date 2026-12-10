import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { AuthService } from '../../service/auth.service';
import { mensajeError } from '../../model';

type Modo = 'login' | 'registro';

@Component({
    selector: 'app-login',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [FormsModule],
    templateUrl: './login.component.html',
    styleUrl: './login.component.css',
})
export class LoginComponent {
    private readonly auth = inject(AuthService);
    private readonly router = inject(Router);
    private readonly route = inject(ActivatedRoute);

    readonly modo = signal<Modo>('login');
    readonly error = signal('');
    readonly info = signal('');
    readonly cargando = signal(false);

    userName = '';
    password = '';
    confirmar = '';

    volver(): void {
        this.router.navigate(['/home']);
    }

    cambiarModo(modo: Modo): void {
        this.modo.set(modo);
        this.error.set('');
        this.info.set('');
        this.password = '';
        this.confirmar = '';
    }

    enviar(): void {
        if (this.modo() === 'login') {
            this.entrar();
        } else {
            this.registrar();
        }
    }

    // Si venía de una pantalla protegida (ej. /devocional), vuelve ahí.
    // Si no: el ADMIN va al panel y el resto al inicio.
    private destinoTrasLogin(): string {
        const pedido = this.route.snapshot.queryParamMap.get('returnUrl');
        if (pedido && pedido.startsWith('/') && !pedido.startsWith('//')) {
            return pedido;
        }
        return this.auth.isAdmin() ? '/admin/recursos' : '/home';
    }

    private entrar(): void {
        this.error.set('');
        this.info.set('');
        this.cargando.set(true);
        this.auth.login({ userName: this.userName, password: this.password }).subscribe({
            next: () => this.router.navigateByUrl(this.destinoTrasLogin()),
            error: e => {
                this.cargando.set(false);
                this.error.set(mensajeError(e));
            },
        });
    }

    private registrar(): void {
        this.error.set('');
        if (this.userName.trim().length < 3) {
            this.error.set('El usuario debe tener al menos 3 caracteres.');
            return;
        }
        if (this.password.length < 8) {
            this.error.set('La contraseña debe tener al menos 8 caracteres.');
            return;
        }
        if (this.password !== this.confirmar) {
            this.error.set('Las contraseñas no coinciden.');
            return;
        }

        this.cargando.set(true);
        this.auth.registro({ userName: this.userName.trim(), password: this.password }).subscribe({
            next: () => {
                this.cargando.set(false);
                this.userName = this.userName.trim();
                this.password = '';
                this.confirmar = '';
                this.modo.set('login');
                this.info.set('Cuenta creada. Ahora iniciá sesión.');
            },
            error: e => {
                this.cargando.set(false);
                this.error.set(mensajeError(e));
            },
        });
    }
}