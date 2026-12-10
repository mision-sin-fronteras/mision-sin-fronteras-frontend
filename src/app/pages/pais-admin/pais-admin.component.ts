import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AdminMenuComponent } from '../../components/admin-menu/admin-menu.component';

import { PaisService } from '../../service/pais.service';
import { mensajeError, Pais } from '../../model';
import { ImportacionPaises } from '../../model/ImportacionPaises';
import { PaisImportacionService } from '../../service/pais-importacion.service';

@Component({
    selector: 'app-pais-admin',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [FormsModule, AdminMenuComponent],
    templateUrl: './pais-admin.component.html',
    styleUrl: './pais-admin.component.css',
})
export class PaisAdminComponent implements OnInit {
    private readonly api = inject(PaisService);
    private readonly importacionApi = inject(PaisImportacionService);
    readonly importando = signal(false);
    readonly resultado = signal<ImportacionPaises | null>(null);
    readonly items = signal<Pais[]>([]);
    readonly form = signal<Pais>({ activo: true });
    readonly error = signal('');

    ngOnInit(): void {
        this.cargar();
    }

    cargar(): void {
        this.api.listar().subscribe({ next: r => this.items.set(r), error: e => this.error.set(mensajeError(e)) });
    }

    set<K extends keyof Pais>(k: K, v: Pais[K]) { this.form.update(f => ({ ...f, [k]: v })); }

    // Selects de relaciones: guarda el objeto completo; si no hay selección manda {} (el backend lo espera así).
    setRel(k: keyof Pais, lista: any[], idKey: string, id: number | null | undefined): void {
        this.form.update(f => ({ ...f, [k]: id == null ? {} : lista.find(o => o[idKey] === id) }));
    }

    editar(item: Pais) { this.form.set({ ...item }); this.error.set(''); window.scrollTo(0, 0); }
    nuevo() { this.form.set({ activo: true }); this.error.set(''); }

    guardar(): void {
        const f = this.form();
        const op = f.paisId ? this.api.actualizar(f) : this.api.crear(f);
        op.subscribe({
            next: () => { this.nuevo(); this.cargar(); },
            error: e => this.error.set(mensajeError(e)),
        });
    }

    quitar(i: Pais): void {
        if (!confirm('¿Desactivar "' + (i.nombre) + '"?')) return;
        this.api.desactivar(i.paisId!).subscribe({ next: () => this.cargar(), error: e => this.error.set(mensajeError(e)) });
    }

    importar(): void {
    this.importando.set(true);
    this.error.set('');
    this.importacionApi.importar().subscribe({
        next: r => {
            this.resultado.set(r);
            this.importando.set(false);
            this.cargar();
        },
        error: e => {
            this.importando.set(false);
            this.error.set(mensajeError(e));
        }
    });
}
}
