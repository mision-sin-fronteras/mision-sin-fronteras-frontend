import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AdminMenuComponent } from '../../components/admin-menu/admin-menu.component';

import { TipoRecursoService } from '../../service/tipo-recurso.service';
import { mensajeError, TipoRecurso } from '../../model';

@Component({
    selector: 'app-tipo-recurso-admin',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [FormsModule, AdminMenuComponent],
    templateUrl: './tipo-recurso-admin.component.html',
    styleUrl: './tipo-recurso-admin.component.css',
})
export class TipoRecursoAdminComponent implements OnInit {
    private readonly api = inject(TipoRecursoService);

    readonly items = signal<TipoRecurso[]>([]);
    readonly form = signal<TipoRecurso>({ tipoActivo: true });
    readonly error = signal('');

    ngOnInit(): void {
        this.cargar();
    }

    cargar(): void {
        this.api.listar().subscribe({ next: r => this.items.set(r), error: e => this.error.set(mensajeError(e)) });
    }

    set<K extends keyof TipoRecurso>(k: K, v: TipoRecurso[K]) { this.form.update(f => ({ ...f, [k]: v })); }

    // Selects de relaciones: guarda el objeto completo; si no hay selección manda {} (el backend lo espera así).
    setRel(k: keyof TipoRecurso, lista: any[], idKey: string, id: number | null | undefined): void {
        this.form.update(f => ({ ...f, [k]: id == null ? {} : lista.find(o => o[idKey] === id) }));
    }

    editar(item: TipoRecurso) { this.form.set({ ...item }); this.error.set(''); window.scrollTo(0, 0); }
    nuevo() { this.form.set({ tipoActivo: true }); this.error.set(''); }

    guardar(): void {
        const f = this.form();
        const op = f.tipoRecursoId ? this.api.actualizar(f) : this.api.crear(f);
        op.subscribe({
            next: () => { this.nuevo(); this.cargar(); },
            error: e => this.error.set(mensajeError(e)),
        });
    }

    quitar(i: TipoRecurso): void {
        if (!confirm('¿Desactivar "' + (i.tipoNombre) + '"?')) return;
        this.api.desactivar(i.tipoRecursoId!).subscribe({ next: () => this.cargar(), error: e => this.error.set(mensajeError(e)) });
    }
}
