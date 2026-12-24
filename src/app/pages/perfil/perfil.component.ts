import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { AuthService } from '../../service/auth.service';
import { PerfilService } from '../../service/perfil.service';
import { PerfilUsuario } from '../../model/PerfilUsuario';
import { mensajeError } from '../../model';

@Component({
    selector: 'app-perfil',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [FormsModule, RouterLink],
    templateUrl: './perfil.component.html',
    styleUrl: './perfil.component.css',
})
export class PerfilComponent implements OnInit {
    private readonly api = inject(PerfilService);
    readonly auth = inject(AuthService);

    readonly perfil = signal<PerfilUsuario | null>(null);
    readonly editando = signal(false);
    readonly guardando = signal(false);
    readonly subiendo = signal(false);
    readonly error = signal('');
    readonly info = signal('');

    nombrePublico = '';
    biografia = '';
    fechaNacimiento = '';

    readonly nombre = computed(() => this.perfil()?.nombrePublico || this.perfil()?.userName || '');
    readonly inicial = computed(() => this.nombre().charAt(0).toUpperCase());
    readonly foto = computed(() => this.api.urlFoto(this.perfil()?.fotoPerfil));

    ngOnInit(): void {
        this.api.obtener().subscribe({
            next: p => this.perfil.set(p),
            error: e => this.error.set(mensajeError(e)),
        });
    }

    editar(): void {
        const p = this.perfil();
        this.nombrePublico = p?.nombrePublico ?? '';
        this.biografia = p?.biografia ?? '';
        this.fechaNacimiento = p?.fechaNacimiento ?? '';
        this.error.set('');
        this.info.set('');
        this.editando.set(true);
    }

    cancelar(): void {
        this.editando.set(false);
    }

    guardar(): void {
        this.guardando.set(true);
        this.error.set('');
        this.api.actualizar({
            nombrePublico: this.nombrePublico.trim(),
            biografia: this.biografia.trim(),
            fechaNacimiento: this.fechaNacimiento || null,
        }).subscribe({
            next: p => {
                this.perfil.set(p);
                this.guardando.set(false);
                this.editando.set(false);
                this.info.set('Perfil actualizado.');
            },
            error: e => {
                this.guardando.set(false);
                this.error.set(mensajeError(e));
            },
        });
    }

    elegirFoto(evento: Event): void {
        const input = evento.target as HTMLInputElement;
        const archivo = input.files?.[0];
        input.value = '';
        if (!archivo) {
            return;
        }
        if (!['image/jpeg', 'image/png', 'image/webp'].includes(archivo.type)) {
            this.error.set('Elegí una imagen JPG, PNG o WebP.');
            return;
        }
        if (archivo.size > 2 * 1024 * 1024) {
            this.error.set('La imagen no puede pesar más de 2 MB.');
            return;
        }
        this.subiendo.set(true);
        this.error.set('');
        this.api.subirFoto(archivo).subscribe({
            next: p => {
                this.perfil.set(p);
                this.subiendo.set(false);
            },
            error: e => {
                this.subiendo.set(false);
                this.error.set(mensajeError(e));
            },
        });
    }

    cerrarSesion(): void {
        this.auth.logout();
    }
}
