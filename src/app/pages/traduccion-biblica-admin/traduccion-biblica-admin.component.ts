import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AdminMenuComponent } from '../../components/admin-menu/admin-menu.component';

import { TraduccionBiblicaService } from '../../service/traduccion-biblica.service';
import { IdiomaService } from '../../service/idioma.service';
import { Idioma, mensajeError, TraduccionBiblica } from '../../model';

@Component({
    selector: 'app-traduccion-biblica-admin',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [FormsModule, AdminMenuComponent],
    templateUrl: './traduccion-biblica-admin.component.html',
    styleUrl: './traduccion-biblica-admin.component.css',
})
export class TraduccionBiblicaAdminComponent implements OnInit {
    private readonly api = inject(TraduccionBiblicaService);
    private readonly idiomasApi = inject(IdiomaService);

    readonly items = signal<TraduccionBiblica[]>([]);
    readonly form = signal<TraduccionBiblica>({ activo: true });
    readonly error = signal('');
    readonly idiomas = signal<Idioma[]>([]);

    ngOnInit(): void {
        this.cargar();
        this.idiomasApi.listar().subscribe(l => this.idiomas.set(l));
    }

    cargar(): void {
        this.api.listar().subscribe({ next: r => this.items.set(r), error: e => this.error.set(mensajeError(e)) });
    }

    set<K extends keyof TraduccionBiblica>(k: K, v: TraduccionBiblica[K]) { this.form.update(f => ({ ...f, [k]: v })); }

    // Selects de relaciones: guarda el objeto completo; si no hay selección manda {} (el backend lo espera así).
    setRel(k: keyof TraduccionBiblica, lista: any[], idKey: string, id: number | null | undefined): void {
        this.form.update(f => ({ ...f, [k]: id == null ? {} : lista.find(o => o[idKey] === id) }));
    }

    editar(item: TraduccionBiblica) { this.form.set({ ...item }); this.error.set(''); window.scrollTo(0, 0); }
    nuevo() { this.form.set({ activo: true }); this.error.set(''); }

    guardar(): void {
        const f = this.form();
        if (!f.idioma?.idiomaId) { this.error.set('Elegí un idioma'); return; }
        const op = f.traduccionId ? this.api.actualizar(f) : this.api.crear(f);
        op.subscribe({
            next: () => { this.nuevo(); this.cargar(); },
            error: e => this.error.set(mensajeError(e)),
        });
    }

    quitar(i: TraduccionBiblica): void {
        if (!confirm('¿Desactivar "' + (i.nombre) + '"?')) return;
        this.api.desactivar(i.traduccionId!).subscribe({ next: () => this.cargar(), error: e => this.error.set(mensajeError(e)) });
    }
}
