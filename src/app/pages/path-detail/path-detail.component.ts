
import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { I18nService } from '../../service/i18n.service';
import { RecursoService } from '../../service/recurso.service';
import { SessionService } from '../../service/session.service';
import { Recurso, TIPO } from '../../model';

@Component({
    selector: 'app-path-detail',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RouterLink],
    templateUrl: './path-detail.component.html',
    styleUrl: './path-detail.component.css',
})
export class PathDetailComponent implements OnInit {
    readonly i18n = inject(I18nService);
    readonly session = inject(SessionService);
    private readonly api = inject(RecursoService);
    private readonly route = inject(ActivatedRoute);

    readonly lista = signal<Recurso[]>([]);
    readonly todos = signal<Recurso[]>([]);
    readonly id = signal(0);
    readonly modalAceptacion = signal(false);

    private esExtra(r: Recurso): boolean {
        return (r.titulo ?? '').trim().toLocaleLowerCase() ===
            'jesús lo termina siendo todo';
    }

    readonly actual = computed(() =>
        this.todos().find(r => r.recursoId === this.id()) ?? null
    );

    readonly esDevocionalExtra = computed(() => {
        const recurso = this.actual();
        return recurso ? this.esExtra(recurso) : false;
    });

    readonly indice = computed(() =>
        this.lista().findIndex(r => r.recursoId === this.id())
    );

    readonly anterior = computed(() =>
        this.esDevocionalExtra()
            ? null
            : this.lista()[this.indice() - 1] ?? null
    );

    readonly siguiente = computed(() =>
        this.esDevocionalExtra()
            ? null
            : this.lista()[this.indice() + 1] ?? null
    );

    readonly parrafos = computed(() => {
        const descripcion = this.actual()?.descripcion ?? '';

        return descripcion
            .split(/\n+/)
            .map(p => p.trim())
            .filter(Boolean)
            .map(texto => ({
                partes: texto
                    .split(/(Jesús\s+es\b[^.!?;\n]*(?:[.!?;]|$))/gi)
                    .filter(Boolean)
                    .map(fragmento => ({
                        texto: fragmento,
                        resaltar: /^Jesús\s+es\b/i.test(fragmento)
                    }))
            }));
    });

    readonly mostrarAceptacion = computed(() =>
        this.actual()?.recursoId === 3
    );

    ngOnInit(): void {
        this.api.publicados(
            this.session.idioma()!.idiomaId!,
            TIPO.DEVOCIONAL
        ).subscribe(recursos => {
            const ordenados = [...recursos].sort(
                (a, b) => (a.recursoId ?? 0) - (b.recursoId ?? 0)
            );

            this.todos.set(ordenados);
            this.lista.set(ordenados.filter(r => !this.esExtra(r)));
        });

        this.route.paramMap.subscribe(p => {
            this.id.set(Number(p.get('id')));
            this.modalAceptacion.set(false);
            window.scrollTo(0, 0);
        });
    }

    abrirModalAceptacion(): void {
        this.modalAceptacion.set(true);
    }

    cerrarModalAceptacion(): void {
        this.modalAceptacion.set(false);
    }
}
