
import { ChangeDetectionStrategy, Component, OnInit, inject, signal, computed } from '@angular/core';
import { RouterLink } from '@angular/router';

import { I18nService } from '../../service/i18n.service';
import { RecursoService } from '../../service/recurso.service';
import { SessionService } from '../../service/session.service';
import { Recurso, TIPO } from '../../model';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'app-path',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RouterLink, CommonModule],
    templateUrl: './path.component.html',
    styleUrl: './path.component.css',
})
export class PathComponent implements OnInit {
    readonly i18n = inject(I18nService);
    readonly session = inject(SessionService);
    private readonly api = inject(RecursoService);

    readonly lista = signal<Recurso[]>([]);
    readonly extra = signal<Recurso | null>(null);

    private esExtra(r: Recurso): boolean {
        return (r.titulo ?? '').trim().toLocaleLowerCase() ===
            'jesús lo termina siendo todo';
    }

    readonly hechos = computed(() =>
        this.lista().filter(r =>
            this.session.leidos().includes(r.recursoId!)
        ).length
    );

    readonly progreso = computed(() =>
        this.lista().length
            ? (this.hechos() / this.lista().length) * 100
            : 0
    );

    readonly recorridoCompletado = computed(() =>
        this.lista().length > 0 &&
        this.hechos() === this.lista().length
    );

    ngOnInit(): void {
        this.api.publicados(
            this.session.idioma()!.idiomaId!,
            TIPO.DEVOCIONAL
        ).subscribe(recursos => {
            const ordenados = [...recursos].sort(
                (a, b) => (a.recursoId ?? 0) - (b.recursoId ?? 0)
            );

            this.lista.set(ordenados.filter(r => !this.esExtra(r)));
            this.extra.set(ordenados.find(r => this.esExtra(r)) ?? null);
        });
    }
}
