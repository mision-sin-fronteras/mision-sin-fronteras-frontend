import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AdminMenuComponent } from '../../components/admin-menu/admin-menu.component';

import { RecursoService } from '../../service/recurso.service';
import { IdiomaService } from '../../service/idioma.service';
import { TipoRecursoService } from '../../service/tipo-recurso.service';
import { CategoriaService } from '../../service/categoria.service';
import { Categoria, Idioma, mensajeError, Recurso, TipoRecurso } from '../../model';

@Component({
    selector: 'app-recurso-admin',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [FormsModule, AdminMenuComponent],
    templateUrl: './recurso-admin.component.html',
    styleUrl: './recurso-admin.component.css',
})
export class RecursoAdminComponent implements OnInit {
    private readonly api = inject(RecursoService);
    private readonly idiomasApi = inject(IdiomaService);
    private readonly tiposApi = inject(TipoRecursoService);
    private readonly categoriasApi = inject(CategoriaService);

    readonly items = signal<Recurso[]>([]);
    readonly form = signal<Recurso>({ estado: 'BORRADOR', publicado: false, categoria: {} });
    readonly error = signal('');
    readonly idiomas = signal<Idioma[]>([]);
    readonly tipos = signal<TipoRecurso[]>([]);
    readonly categorias = signal<Categoria[]>([]);
    readonly estados = ['BORRADOR', 'PUBLICADO', 'DESACTIVADO'];

    ngOnInit(): void {
        this.cargar();
        this.idiomasApi.listar().subscribe(l => this.idiomas.set(l));
        this.tiposApi.listar().subscribe(l => this.tipos.set(l));
        this.categoriasApi.listar().subscribe(l => this.categorias.set(l));
    }

    cargar(): void {
        this.api.listar().subscribe({ next: r => this.items.set(r), error: e => this.error.set(mensajeError(e)) });
    }

    set<K extends keyof Recurso>(k: K, v: Recurso[K]) { this.form.update(f => ({ ...f, [k]: v })); }

    // Selects de relaciones: guarda el objeto completo; si no hay selección manda {} (el backend lo espera así).
    setRel(k: keyof Recurso, lista: any[], idKey: string, id: number | null | undefined): void {
        this.form.update(f => ({ ...f, [k]: id == null ? {} : lista.find(o => o[idKey] === id) }));
    }

    editar(item: Recurso) { this.form.set({ ...item }); this.error.set(''); window.scrollTo(0, 0); }
    nuevo() { this.form.set({ estado: 'BORRADOR', publicado: false, categoria: {} }); this.error.set(''); }

    guardar(): void {
        const f = this.form();
        if (!f.idioma?.idiomaId) { this.error.set('Elegí un idioma'); return; }
        if (!f.tipoRecurso?.tipoRecursoId) { this.error.set('Elegí un tipo de recurso'); return; }
        const op = f.recursoId ? this.api.actualizar(f) : this.api.crear(f);
        op.subscribe({
            next: () => { this.nuevo(); this.cargar(); },
            error: e => this.error.set(mensajeError(e)),
        });
    }

    quitar(i: Recurso): void {
        if (!confirm('¿Eliminar "' + (i.titulo) + '"?')) return;
        this.api.eliminar(i.recursoId!).subscribe({ next: () => this.cargar(), error: e => this.error.set(mensajeError(e)) });
    }

    publicar(r: Recurso): void {
        this.api.publicar(r.recursoId!).subscribe({ next: () => this.cargar(), error: e => this.error.set(mensajeError(e)) });
    }
}
