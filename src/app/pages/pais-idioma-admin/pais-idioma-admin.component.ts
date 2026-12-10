import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AdminMenuComponent } from '../../components/admin-menu/admin-menu.component';

import { PaisIdiomaService } from '../../service/pais-idioma.service';
import { PaisService } from '../../service/pais.service';
import { IdiomaService } from '../../service/idioma.service';
import { Idioma, mensajeError, Pais, PaisIdioma } from '../../model';

@Component({
    selector: 'app-pais-idioma-admin',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [FormsModule, AdminMenuComponent],
    templateUrl: './pais-idioma-admin.component.html',
    styleUrl: './pais-idioma-admin.component.css',
})
export class PaisIdiomaAdminComponent implements OnInit {
    private readonly api = inject(PaisIdiomaService);
    private readonly paisesApi = inject(PaisService);
    private readonly idiomasApi = inject(IdiomaService);
    

    readonly items = signal<PaisIdioma[]>([]);
    readonly form = signal<PaisIdioma>({ esOficial: false, esPrincipal: false });
    readonly error = signal('');
    readonly paises = signal<Pais[]>([]);
    readonly idiomas = signal<Idioma[]>([]);

    ngOnInit(): void {
        this.cargar();
        this.paisesApi.listar().subscribe(l => this.paises.set(l));
        this.idiomasApi.listar().subscribe(l => this.idiomas.set(l));
    }

    cargar(): void {
        this.api.listar().subscribe({ next: r => this.items.set(r), error: e => this.error.set(mensajeError(e)) });
    }

    set<K extends keyof PaisIdioma>(k: K, v: PaisIdioma[K]) { this.form.update(f => ({ ...f, [k]: v })); }

    // Selects de relaciones: guarda el objeto completo; si no hay selección manda {} (el backend lo espera así).
    setRel(k: keyof PaisIdioma, lista: any[], idKey: string, id: number | null | undefined): void {
        this.form.update(f => ({ ...f, [k]: id == null ? {} : lista.find(o => o[idKey] === id) }));
    }

    editar(item: PaisIdioma) { this.form.set({ ...item }); this.error.set(''); window.scrollTo(0, 0); }
    nuevo() { this.form.set({ esOficial: false, esPrincipal: false }); this.error.set(''); }

    guardar(): void {
        const f = this.form();
        if (!f.pais?.paisId) { this.error.set('Elegí un país'); return; }
        if (!f.idioma?.idiomaId) { this.error.set('Elegí un idioma'); return; }
        const op = f.paisIdiomaId ? this.api.actualizar(f) : this.api.crear(f);
        op.subscribe({
            next: () => { this.nuevo(); this.cargar(); },
            error: e => this.error.set(mensajeError(e)),
        });
    }

    quitar(i: PaisIdioma): void {
        if (!confirm('¿Eliminar "' + ((i.pais?.nombre + ' / ' + i.idioma?.nombre)) + '"?')) return;
        this.api.eliminar(i.paisIdiomaId!).subscribe({ next: () => this.cargar(), error: e => this.error.set(mensajeError(e)) });
    }
}
