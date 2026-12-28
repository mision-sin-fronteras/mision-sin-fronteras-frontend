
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
    email = '';
    // Reglas de contraseña
    get cumpleLongitud(): boolean {
        return this.password.length >= 8;
    }

    get cumpleNumero(): boolean {
        return /[0-9]/.test(this.password);
    }

    get cumpleEspecial(): boolean {
        return /[^\p{L}\p{N}\s]/u.test(this.password);
    }

    get passwordValida(): boolean {
        return this.cumpleLongitud && this.cumpleNumero && this.cumpleEspecial;
    }

    volver(): void {
        this.router.navigate(['/home']);
    }

    cambiarModo(modo: Modo): void {
        this.modo.set(modo);
        this.error.set('');
        this.info.set('');
        this.password = '';
        this.confirmar = '';
        this.email = '';
    }

    enviar(): void {
        if (this.modo() === 'login') {
            this.entrar();
        } else {
            this.registrar();
        }
    }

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

        this.auth.login({
            userName: this.userName,
            password: this.password
        }).subscribe({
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

    if (!this.email.trim() ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.email.trim())) {
        this.error.set('Ingresá un correo electrónico válido.');
        return;
    }

    if (!this.passwordValida) {
        this.error.set('La contraseña debe cumplir todos los requisitos indicados.');
        return;
    }

    if (this.password !== this.confirmar) {
        this.error.set('Las contraseñas no coinciden.');
        return;
    }

    this.cargando.set(true);

    this.auth.registro({
        userName: this.userName.trim(),
        email: this.email.trim().toLowerCase(),
        password: this.password
    }).subscribe({
        next: () => {
            this.cargando.set(false);
            this.userName = this.userName.trim();
            this.email = '';
            this.password = '';
            this.confirmar = '';
            this.modo.set('login');
            this.info.set('Cuenta creada. Ahora iniciá sesión.');
        },
        error: e => {
            this.cargando.set(false);
            this.error.set(mensajeError(e));
        }
    });
}
recuperarPassword(): void {
    this.error.set('');
    this.info.set('');
    this.router.navigate(['/recuperar-password']);
}
}
