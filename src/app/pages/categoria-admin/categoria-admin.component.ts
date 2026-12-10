import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AdminMenuComponent } from '../../components/admin-menu/admin-menu.component';

import { CategoriaService } from '../../service/categoria.service';
import { Categoria, mensajeError } from '../../model';

@Component({
    selector: 'app-categoria-admin',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [FormsModule, AdminMenuComponent],
    templateUrl: './categoria-admin.component.html',
    styleUrl: './categoria-admin.component.css',
})
export class CategoriaAdminComponent implements OnInit {
    private readonly api = inject(CategoriaService);

    readonly items = signal<Categoria[]>([]);
    readonly form = signal<Categoria>({ catActivo: true });
    readonly error = signal('');

    ngOnInit(): void {
        this.cargar();
    }

    cargar(): void {
        this.api.listar().subscribe({ next: r => this.items.set(r), error: e => this.error.set(mensajeError(e)) });
    }

    set<K extends keyof Categoria>(k: K, v: Categoria[K]) { this.form.update(f => ({ ...f, [k]: v })); }

    // Selects de relaciones: guarda el objeto completo; si no hay selección manda {} (el backend lo espera así).
    setRel(k: keyof Categoria, lista: any[], idKey: string, id: number | null | undefined): void {
        this.form.update(f => ({ ...f, [k]: id == null ? {} : lista.find(o => o[idKey] === id) }));
    }

    editar(item: Categoria) { this.form.set({ ...item }); this.error.set(''); window.scrollTo(0, 0); }
    nuevo() { this.form.set({ catActivo: true }); this.error.set(''); }

    guardar(): void {
        const f = this.form();
        const op = f.categoriaId ? this.api.actualizar(f) : this.api.crear(f);
        op.subscribe({
            next: () => { this.nuevo(); this.cargar(); },
            error: e => this.error.set(mensajeError(e)),
        });
    }

    quitar(i: Categoria): void {
        if (!confirm('¿Desactivar "' + (i.catNombre) + '"?')) return;
        this.api.desactivar(i.categoriaId!).subscribe({ next: () => this.cargar(), error: e => this.error.set(mensajeError(e)) });
    }
}
