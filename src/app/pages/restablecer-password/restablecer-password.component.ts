import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { AuthService } from '../../service/auth.service';
import { mensajeError } from '../../model';

@Component({
    selector: 'app-restablecer-password',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [FormsModule],
    templateUrl: './restablecer-password.component.html',
    styleUrl: './restablecer-password.component.css',
})
export class RestablecerPasswordComponent {
    private readonly auth = inject(AuthService);
    private readonly router = inject(Router);
    private readonly route = inject(ActivatedRoute);

    readonly error = signal('');
    readonly exito = signal(false);
    readonly cargando = signal(false);

    readonly token = this.route.snapshot.queryParamMap.get('token') ?? '';

    nuevaPassword = '';
    confirmarPassword = '';

    get cumpleLongitud(): boolean {
        return this.nuevaPassword.length >= 8;
    }

    get cumpleNumero(): boolean {
        return /[0-9]/.test(this.nuevaPassword);
    }

    get cumpleEspecial(): boolean {
        return /[^\p{L}\p{N}\s]/u.test(this.nuevaPassword);
    }

    get passwordValida(): boolean {
        return this.cumpleLongitud &&
            this.cumpleNumero &&
            this.cumpleEspecial;
    }

    get passwordsCoinciden(): boolean {
        return this.nuevaPassword === this.confirmarPassword;
    }

    restablecer(): void {
        this.error.set('');

        if (!this.token) {
            this.error.set('El enlace de recuperación no es válido o está incompleto.');
            return;
        }

        if (!this.passwordValida) {
            this.error.set('La contraseña no cumple todos los requisitos.');
            return;
        }

        if (!this.passwordsCoinciden) {
            this.error.set('Las contraseñas no coinciden.');
            return;
        }

        this.cargando.set(true);

        this.auth.restablecerPassword(
            this.token,
            this.nuevaPassword
        ).subscribe({
            next: () => {
                this.cargando.set(false);
                this.exito.set(true);
                this.nuevaPassword = '';
                this.confirmarPassword = '';
            },
            error: e => {
                this.cargando.set(false);
                this.error.set(mensajeError(e));
            }
        });
    }

    volverLogin(): void {
        this.router.navigate(['/login']);
    }
}