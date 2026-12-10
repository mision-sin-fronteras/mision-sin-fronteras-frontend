import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AdminMenuComponent } from '../../components/admin-menu/admin-menu.component';

import { UsuarioService } from '../../service/usuario.service';
import { mensajeError, Usuario } from '../../model';

@Component({
    selector: 'app-usuario-admin',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [FormsModule, AdminMenuComponent],
    templateUrl: './usuario-admin.component.html',
    styleUrl: './usuario-admin.component.css',
})
export class UsuariosAdminComponent implements OnInit {
    private readonly api = inject(UsuarioService);

    readonly items = signal<Usuario[]>([]);
    readonly form = signal<Usuario>({ activo: true });
    readonly error = signal('');

    ngOnInit(): void {
        this.cargar();
    }

    cargar(): void {
        this.api.listar().subscribe({ next: r => this.items.set(r), error: e => this.error.set(mensajeError(e)) });
    }

    set<K extends keyof Usuario>(k: K, v: Usuario[K]) { this.form.update(f => ({ ...f, [k]: v })); }

    // Selects de relaciones: guarda el objeto completo; si no hay selección manda {} (el backend lo espera así).
    setRel(k: keyof Usuario, lista: any[], idKey: string, id: number | null | undefined): void {
        this.form.update(f => ({ ...f, [k]: id == null ? {} : lista.find(o => o[idKey] === id) }));
    }

    editar(item: Usuario) { this.form.set({ ...item }); this.error.set(''); window.scrollTo(0, 0); }
    nuevo() { this.form.set({ activo: true }); this.error.set(''); }

    guardar(): void {
        const f = this.form();
        const op = f.usuarioId ? this.api.actualizar(f) : this.api.crear(f);
        op.subscribe({
            next: () => { this.nuevo(); this.cargar(); },
            error: e => this.error.set(mensajeError(e)),
        });
    }

    quitar(i: Usuario): void {
        if (!confirm('¿Eliminar "' + (i.nombre) + '"?')) return;
        this.api.eliminar(i.usuarioId!).subscribe({ next: () => this.cargar(), error: e => this.error.set(mensajeError(e)) });
    }
}
