import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { IdiomaService } from '../../service/idioma.service';
import { AdminMenuComponent } from '../../components/admin-menu/admin-menu.component';
import { Idioma, mensajeError } from '../../model';
import { ImportacionIdiomas } from '../../model/importacionIdiomas';

@Component({
    selector: 'app-idioma-admin',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [FormsModule, AdminMenuComponent],
    templateUrl: './idioma-admin.component.html',
    styleUrl: './idioma-admin.component.css',
})
export class IdiomaAdminComponent implements OnInit {
    private readonly api = inject(IdiomaService);

    readonly items = signal<Idioma[]>([]);
    readonly form = signal<Idioma>({ activo: true });
    readonly error = signal('');
    readonly importando = signal(false);
    readonly resultado = signal<ImportacionIdiomas | null>(null);

    ngOnInit(): void {
        this.cargar();
    }

    cargar(): void {
        this.api.listar().subscribe({ next: r => this.items.set(r), error: e => this.error.set(mensajeError(e)) });
    }

    set<K extends keyof Idioma>(k: K, v: Idioma[K]) { this.form.update(f => ({ ...f, [k]: v })); }

    // Selects de relaciones: guarda el objeto completo; si no hay selección manda {} (el backend lo espera así).
    setRel(k: keyof Idioma, lista: any[], idKey: string, id: number | null | undefined): void {
        this.form.update(f => ({ ...f, [k]: id == null ? {} : lista.find(o => o[idKey] === id) }));
    }

    editar(item: Idioma) { this.form.set({ ...item }); this.error.set(''); window.scrollTo(0, 0); }
    nuevo() { this.form.set({ activo: true }); this.error.set(''); }

    guardar(): void {
        const f = this.form();
        const op = f.idiomaId ? this.api.actualizar(f) : this.api.crear(f);
        op.subscribe({
            next: () => { this.nuevo(); this.cargar(); },
            error: e => this.error.set(mensajeError(e)),
        });
    }

    quitar(i: Idioma): void {
        if (!confirm('¿Desactivar "' + (i.nombre) + '"?')) return;
        this.api.desactivar(i.idiomaId!).subscribe({ next: () => this.cargar(), error: e => this.error.set(mensajeError(e)) });
    }
    importar(): void {
    this.importando.set(true);
    this.error.set('');
    this.api.importar().subscribe({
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
