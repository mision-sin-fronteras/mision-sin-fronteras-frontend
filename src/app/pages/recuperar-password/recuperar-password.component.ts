import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import { AuthService } from '../../service/auth.service';
import { mensajeError } from '../../model';

@Component({
    selector: 'app-recuperar-password',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [FormsModule],
    templateUrl: './recuperar-password.component.html',
    styleUrl: './recuperar-password.component.css',
})
export class RecuperarPasswordComponent {
    private readonly auth = inject(AuthService);
    private readonly router = inject(Router);

    readonly error = signal('');
    readonly info = signal('');
    readonly cargando = signal(false);

    email = '';

    enviar(): void {
        this.error.set('');
        this.info.set('');

        const correo = this.email.trim().toLowerCase();

        if (!correo || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
            this.error.set('Ingresá un correo electrónico válido.');
            return;
        }

        this.cargando.set(true);

        this.auth.solicitarRecuperacion(correo).subscribe({
            next: respuesta => {
                this.cargando.set(false);
                this.info.set(
                    respuesta?.mensaje ||
                    'Si el correo está registrado, recibirás un enlace para restablecer tu contraseña.'
                );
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